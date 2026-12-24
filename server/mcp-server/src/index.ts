import "dotenv/config";
import express from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { addCharacter, createEpisode, createShow, getShow, listShows } from "./store.js";

const app = express(); app.use(cors()); app.use(express.json({limit:"1mb"}));
const token = process.env.NEBULA_API_TOKEN ?? "";
app.use((req,res,next)=>{ if(!token || req.path==="/health") return next(); const supplied=req.header("authorization")?.replace(/^Bearer /i,""); if(supplied!==token) return res.status(401).json({error:"Unauthorized"}); next(); });
function makeMcp(){
 const mcp=new McpServer({name:"nebula-shows",version:"0.1.0"});
 mcp.tool("nebula_create_show","Create a show project.",{title:z.string().min(1).max(120),logline:z.string().max(300).optional(),synopsis:z.string().max(5000).optional(),genre:z.enum(["fantasy","romance","mystery","sci-fi","horror","action","comedy","drama","anime"]).optional(),visualStyle:z.string().max(160).optional(),language:z.string().max(80).optional()},async input=>{const show=createShow(input);return{content:[{type:"text",text:JSON.stringify(show,null,2)}],structuredContent:show};});
 mcp.tool("nebula_list_shows","List all show projects.",{},async()=>{const shows=listShows();return{content:[{type:"text",text:JSON.stringify(shows,null,2)}],structuredContent:{shows}};});
 mcp.tool("nebula_get_show","Get a show with its characters and episodes.",{showId:z.string().uuid()},async({showId})=>{const show=getShow(showId);return show?{content:[{type:"text",text:JSON.stringify(show,null,2)}],structuredContent:show}:{isError:true,content:[{type:"text",text:"Show not found"}]};});
 mcp.tool("nebula_add_character","Add a reusable character profile; keep visualPrompt stable for later consistency.",{showId:z.string().uuid(),name:z.string().min(1).max(100),role:z.string().max(100),description:z.string().max(2000),visualPrompt:z.string().max(3000),voiceNotes:z.string().max(1000).optional()},async({showId,...input})=>{try{const character=addCharacter(showId,{...input,voiceNotes:input.voiceNotes??""});return{content:[{type:"text",text:JSON.stringify(character,null,2)}],structuredContent:character};}catch(e){return{isError:true,content:[{type:"text",text:e instanceof Error?e.message:"Error"}]};}});
 mcp.tool("nebula_create_episode","Create an episode outline.",{showId:z.string().uuid(),season:z.number().int().min(1),number:z.number().int().min(1),title:z.string().min(1).max(160),synopsis:z.string().max(3000).optional()},async({showId,...input})=>{try{const episode=createEpisode(showId,{...input,synopsis:input.synopsis??""});return{content:[{type:"text",text:JSON.stringify(episode,null,2)}],structuredContent:episode};}catch(e){return{isError:true,content:[{type:"text",text:e instanceof Error?e.message:"Error"}]};}});
 mcp.tool("nebula_generation_status","Report configured generation integrations; no media is generated without a real adapter.",{},async()=>({content:[{type:"text",text:JSON.stringify({textProviderKeyPresent:Boolean(process.env.OPENAI_API_KEY||process.env.ANTHROPIC_API_KEY),imageVideo:"no adapter installed",note:"Connect a licensed provider or local model runtime before media generation."},null,2)}]}));
 return mcp;
}
app.get("/health",(_q,r)=>r.json({ok:true,service:"nebula-shows-mcp",version:"0.1.0"}));
app.get("/api/shows",(_q,r)=>r.json({shows:listShows()}));
app.post("/api/shows",(q,r)=>{try{r.status(201).json({show:createShow(q.body)});}catch{r.status(400).json({error:"Invalid show input"});}});
app.get("/api/shows/:id",(q,r)=>{const show=getShow(q.params.id);show?r.json({show}):r.status(404).json({error:"Show not found"});});
app.post("/api/shows/:id/characters",(q,r)=>{try{r.status(201).json({character:addCharacter(q.params.id,q.body)});}catch(e){r.status(400).json({error:e instanceof Error?e.message:"Invalid character"});}});
app.post("/api/shows/:id/episodes",(q,r)=>{try{r.status(201).json({episode:createEpisode(q.params.id,q.body)});}catch(e){r.status(400).json({error:e instanceof Error?e.message:"Invalid episode"});}});
app.get("/api/providers",(_q,r)=>r.json({providers:[{id:"comfyui",kind:"image-video",configured:false,freeSoftware:true,requiresHardware:true},{id:"piper",kind:"tts",configured:false,freeSoftware:true,requiresLocalRuntime:true},{id:"ffmpeg",kind:"editing",configured:false,freeSoftware:true,requiresLocalRuntime:true}],notice:"Open-source software does not make compute or hosting unlimited."}));
app.all("/mcp",async(req,res)=>{const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined});res.on("close",()=>{void transport.close();});const mcp=makeMcp();await mcp.connect(transport);await transport.handleRequest(req,res,req.body);});
const port=Number(process.env.PORT??8787);app.listen(port,process.env.HOST??"0.0.0.0",()=>console.log(`NEBULA SHOWS listening on :${port}`));
