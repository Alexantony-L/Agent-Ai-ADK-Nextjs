import {InferUITools, UIDataTypes, UIMessage,streamText,convertToModelMessages,tool ,stepCountIs} from "ai";
import { openai } from "@ai-sdk/openai";
import {z} from "zod";
const tools={
    getWeather:tool({
        description:"Get the current weather for a given location.",
        inputSchema:z.object({
            location:z.string().describe("The city and state, e.g. San Francisco, CA"),
        }),
        execute: async({location})=>{
            if(location.toLowerCase()=== "india"){
                return '70 and sunny'
            }else if(location.toLowerCase()=== "new york"){
                return '60 and cloudy'
            }else{
                return 'unknown location'
            }
        }
    })
}
export type ChatTools= InferUITools<typeof tools>;
export type ChatMessages= UIMessage<never,UIDataTypes,ChatTools>;

export async function POST(req: Request) {
    try{
    const {messages}:{messages:ChatMessages[]}= await req.json();
    const result= streamText({
        model:openai("gpt-4.1-nano"),
        messages:convertToModelMessages(messages),
        tools,
        stopWhen: stepCountIs(2)
        ,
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