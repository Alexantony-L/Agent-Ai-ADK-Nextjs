import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
    try{
    const {message}= await req.json();
  const {text}=await  generateText({
        model:openai("gpt-4.1-nano"),
        prompt: message,
    })
    return Response.json({text});
}catch(err){
    console.log(err);
    return Response.json({error: err instanceof Error ? err.message : 'Unknown error'},{status:500});       
}
}