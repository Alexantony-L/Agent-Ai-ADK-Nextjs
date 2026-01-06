import { NextRequest, NextResponse } from "next/server";
import { YoutubeTranscript } from 'youtube-transcript';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || (!url.includes("youtube.com") && !url.includes("youtu.be"))) {
      return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
    }

    // Extract video ID from URL
    const videoId = url.includes("youtube.com/shorts/") 
      ? url.split("shorts/")[1]?.split("?")[0] 
      : url.split("v=")[1]?.split("&")[0] || url.split("youtu.be/")[1]?.split("?")[0];

    if (!videoId) {
      return NextResponse.json({ error: "Could not extract video ID" }, { status: 400 });
    }

    console.log("Fetching transcript for:", videoId);

    // Get transcript
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    
    // Combine all text segments
    const fullText = transcript.map(segment => segment.text).join(' ');

    console.log(`✅ Transcript ready: ${transcript} segments`);

    return NextResponse.json({ 
      text: fullText.trim(),
      segments: transcript,  // Optional: return timed segments
      videoId 
    });

  } catch (err: any) {
    console.error("Transcript error:", err.message);
    
    return NextResponse.json({ 
      error: "No transcript available (auto-generated captions may be disabled)",
      details: err.message,
      tip: "Try a video with captions enabled"
    }, { status: 400 });
  }
}
