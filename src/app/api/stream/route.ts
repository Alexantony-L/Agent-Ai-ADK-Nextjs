import { streamText } from "ai";
import {openai} from "@ai-sdk/openai";
export async function POST(request: Request) {  
    try{
   const {prompt}= await request.json();
   const stream=await streamText({
    model:openai("gpt-4.1-nano"),
    prompt
   });
   stream.usage.then((usage)=>{
    console.log("Usage:",usage);
   })
   return stream.toUIMessageStreamResponse()

    } catch(err){
        console.log(err);
        return Response.json({error: err instanceof Error ? err.message : 'Unknown error'},{status:500});       
    }
}