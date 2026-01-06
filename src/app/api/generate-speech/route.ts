import { experimental_generateSpeech as generateSpeech } from "ai";
import { openai } from "@ai-sdk/openai";
export async function POST(req: Request) {
    try{
    const {text}= await req.json();
    const {audio}= await generateSpeech({
         model:openai.speech("tts-1"),
         text

    });
  
    const arrayBuffer = Buffer.from(audio.uint8Array);
    const blob = new Blob([arrayBuffer], { type: audio.mediaType || "audio/mpeg" });
    return new Response(blob, {
        headers: {
            "Content-Type": audio.mediaType || "audio/mpeg",
        },
    })
 } catch(err){
        console.log(err);
        return Response.json({error: err instanceof Error ? err.message : 'Unknown error'},{status:500});       
    }
}