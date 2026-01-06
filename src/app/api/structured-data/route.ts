import { streamObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { recipeSchema } from "./schema";
export async function POST(req: Request) {
    try{
        const {dish}=await req.json();
       const result= streamObject({
            model:openai("gpt-4.1-nano"),
            schema:recipeSchema,
            prompt:`Provide structured data in JSON format for a recipe of ${dish}. Ensure the JSON is properly formatted.`,
        });
    result.usage.then((usage)=>{
        console.log("Usage:",usage);
       })
    return result.toTextStreamResponse()
 } catch(err){
        console.log(err);
        return Response.json({error: err instanceof Error ? err.message : 'Unknown error'},{status:500});       
    }
}