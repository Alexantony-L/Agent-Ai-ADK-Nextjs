import { UIMessage,streamText,convertToModelMessages } from "ai";
import { openai } from "@ai-sdk/openai";
export async function POST(req: Request) {
    try{
    const {messages}:{messages:UIMessage[]}= await req.json();
    const result= streamText({
        //model:openai("gpt-4o"),
         model:openai("gpt-4.1-nano"),
        messages:[
            {role:"system",content:"You are a helpful assistant. keep response under 3 sentences. and focus on practical answers."},
            ...convertToModelMessages(messages)
        ],
    });
    result.usage.then((usage)=>{
        console.log("Usage:",usage);
       })
    return result.toUIMessageStreamResponse()
 } catch(err){
        console.log(err);
        return Response.json({error: err instanceof Error ? err.message : 'Unknown error'},{status:500});       
    }
}