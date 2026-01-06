import { experimental_generateImage as generateImage} from "ai";
import {openai} from "@ai-sdk/openai";
export async function POST(request: Request) {  
    try{
   const {prompt}= await request.json();
   const {image}=await generateImage({
    model:openai.imageModel("dall-e-3"),
    prompt,
    size:"1024x1024",
    providerOptions:{
        openai:{
            style:"vivid",
            quality:"hd"
        }
    }

   });

   return Response.json(image.base64);

    } catch(err){
        console.log(err);
        return Response.json({error: err instanceof Error ? err.message : 'Unknown error'},{status:500});       
    }
}