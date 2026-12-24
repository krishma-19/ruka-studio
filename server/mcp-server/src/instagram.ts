type PublishInput = { caption?: string; imageUrl?: string; videoUrl?: string };
const apiVersion = () => process.env.META_GRAPH_API_VERSION;
const base = () => { const v=apiVersion(); if(!v) throw new Error("Set META_GRAPH_API_VERSION to a supported Meta Graph API version"); return `https://graph.facebook.com/${v}`; };
const credentials = () => { const token=process.env.INSTAGRAM_ACCESS_TOKEN, userId=process.env.INSTAGRAM_USER_ID; if(!token||!userId) throw new Error("Set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_USER_ID first"); return {token,userId}; };
async function graph(path:string, params:Record<string,string>, method:"GET"|"POST"="POST") {
 const {token}=credentials(); const url=new URL(`${base()}/${path}`); const body=new URLSearchParams({...params,access_token:token});
 const response= method==="GET" ? await fetch(`${url}?${body.toString()}`) : await fetch(url,{method,headers:{"content-type":"application/x-www-form-urlencoded"},body});
 const data=await response.json() as any; if(!response.ok||data.error) throw new Error(data.error?.message??`Instagram Graph API request failed (${response.status})`); return data;
}
export function instagramStatus(){return {configured:Boolean(process.env.INSTAGRAM_ACCESS_TOKEN&&process.env.INSTAGRAM_USER_ID&&process.env.META_GRAPH_API_VERSION),accountId:process.env.INSTAGRAM_USER_ID?"configured":"missing",apiVersion:process.env.META_GRAPH_API_VERSION??"missing",requirements:["Instagram professional account","Linked Facebook Page","Meta app with Instagram content publishing permissions","Long-lived access token","Publicly accessible HTTPS media URL"]};}
async function publish(input:PublishInput,kind:"IMAGE"|"REELS") {
 const {userId}=credentials(); const mediaUrl=kind==="IMAGE"?input.imageUrl:input.videoUrl; if(!mediaUrl) throw new Error(kind==="IMAGE"?"imageUrl is required":"videoUrl is required");
 const parsed=new URL(mediaUrl); if(parsed.protocol!=="https:") throw new Error("Instagram media URLs must be public HTTPS URLs");
 const params:Record<string,string>={caption:input.caption??""}; if(kind==="IMAGE") params.image_url=mediaUrl; else {params.video_url=mediaUrl;params.media_type="REELS";params.share_to_feed="true";}
 const container=await graph(`${userId}/media`,params); if(!container.id) throw new Error("Instagram did not return a media container ID");
 if(kind==="REELS") { let ready=false; for(let i=0;i<45;i++){const state=await graph(container.id,{fields:"status_code,status"},"GET");if(state.status_code==="FINISHED"){ready=true;break;}if(state.status_code==="ERROR"||state.status_code==="EXPIRED")throw new Error(state.status??`Instagram reel processing ${state.status_code}`);await new Promise(r=>setTimeout(r,2000));} if(!ready)throw new Error("Reel processing is still pending; retry publishing after the container finishes processing"); }
 const result=await graph(`${userId}/media_publish`,{creation_id:container.id}); return {id:result.id,creationId:container.id,mediaType:kind,status:"published" as const};
}
export const publishInstagramImage=(input:PublishInput)=>publish(input,"IMAGE");
export const publishInstagramReel=(input:PublishInput)=>publish(input,"REELS");
