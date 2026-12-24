import { useEffect, useState } from "react";
import { Plus, Sparkles, Search, Film, Youtube, Puzzle } from "lucide-react";
import PluginManager from "./PluginManager";
import YoutubeControlCenter from "./YoutubeControlCenter";
type Show = { id: string; title: string; logline: string; genre: string; characters: any[]; episodes: any[] };
const API = import.meta.env.VITE_API_URL || "http://localhost:8787";
export default function App() {
 const [shows,setShows]=useState<Show[]>([]),[title,setTitle]=useState(""),[genre,setGenre]=useState("fantasy"),[query,setQuery]=useState(""),[error,setError]=useState(""),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[view,setView]=useState<"shows"|"youtube"|"plugins">("shows");
 async function refresh(){try{const r=await fetch(API+"/api/shows");const d=await r.json();setShows(d.shows||[]);setError("");}catch{setError("Start the API server to save and load projects.");}}
 useEffect(()=>{void refresh();},[]);
 async function create(){if(!title.trim())return;setBusy(true);try{const r=await fetch(API+"/api/shows",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,genre,visualStyle:"Cinematic 3D anime",language:"English"})});if(!r.ok)throw Error("Unable to create show");setTitle("");setOpen(false);await refresh();}catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setBusy(false);}}
 const filtered=shows.filter(s=>s.title.toLowerCase().includes(query.toLowerCase()));
 return <div className="shell"><aside><div className="logo">â¦ RUKA <small>STUDIO</small></div><p>WORKSPACE</p>
  <a className={view==="shows"?"selected":""} onClick={()=>setView("shows")}>âãDiscover</a>
  <a onClick={()=>{setView("shows");setOpen(true);}}>ï¼ãCreate a show</a>
  <a onClick={()=>setView("shows")}>â¤ãMy library</a><a onClick={()=>setView("shows")}>âãCharacters</a><a onClick={()=>setView("shows")}>â£ãProduction</a>
  <a className={view==="youtube"?"selected":""} onClick={()=>setView("youtube")}><Youtube size={14}/>ãYouTube Control</a><a className={view==="plugins"?"selected":""} onClick={()=>setView("plugins")}><Puzzle size={14}/>ãPlugins & Skills</a>
  <div className="profile">Creator workspace<br/><small>Personal studio</small></div></aside>
 <main>{view==="plugins"?<PluginManager/>:view==="youtube"?<YoutubeControlCenter/>:<><header><div className="search"><Search size={16}/><input placeholder="Search your story universe" value={query} onChange={e=>setQuery(e.target.value)}/></div><button onClick={()=>setOpen(true)}><Plus size={16}/> New show</button></header>
  <section className="hero"><span><Sparkles size={14}/> YOUR IMAGINATION, IN EPISODES</span><h1>Every universe<br/>starts with <em>a story.</em></h1><p>Build original worlds, unforgettable characters and cinematic series â one episode at a time.</p><button onClick={()=>setOpen(true)}>Create your universeãâ</button></section>
  <section><small>YOUR CREATIVE SPACE</small><h2>My shows <i>{shows.length}</i></h2>{error&&<div className="error">{error}</div>}
   {filtered.length===0?<div className="empty"><Film size={28}/><h3>Your next favourite story starts here</h3><p>Create a show to begin building its world, cast and episodes.</p><button onClick={()=>setOpen(true)}>ï¼ Create your first show</button></div>:<div className="grid">{filtered.map(s=><article key={s.id}><div className="cover">â§</div><h3>{s.title}</h3><p>{s.logline||"A new universe is taking shape."}</p><small>{s.genre} Â· {s.characters.length} characters Â· {s.episodes.length} episodes</small></article>)}</div>}</section>
  <footer>RUKA SHOWS Â· Build worlds. Tell stories. Keep creating.</footer></>}</main>
 {open&&<div className="shade" onClick={()=>setOpen(false)}><div className="dialog" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setOpen(false)}>Ã</button><small>NEW PROJECT</small><h2>Create a show</h2><label>Show title</label><input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. The 13th Soul"/><label>Genre</label><select value={genre} onChange={e=>setGenre(e.target.value)}>{["fantasy","romance","mystery","sci-fi","horror","action","comedy","drama","anime"].map(g=><option key={g}>{g}</option>)}</select><button disabled={!title.trim()||busy} onClick={()=>void create()}>{busy?"Creatingâ¦":"Create show â"}</button></div></div>}
 </div>;
}
