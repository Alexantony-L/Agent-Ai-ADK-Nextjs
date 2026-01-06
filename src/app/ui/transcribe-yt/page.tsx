"use client";

import { useState } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");

  const transcribe = async () => {
    setLoading(true);
    setText("");

    const res = await fetch("/api/transcribe-yt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await res.json();
    setText(data.text || data.error);

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col items-center pt-20 px-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-2xl">
        <h1 className="text-3xl font-bold mb-6 text-center">
          🎧 YouTube → Text Transcription
        </h1>

        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste YouTube URL..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            onClick={transcribe}
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Transcribing..." : "Transcribe"}
          </button>
        </div>

        {text && (
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h2 className="font-semibold text-lg mb-2">Transcript:</h2>
            <p className="whitespace-pre-wrap text-gray-800">{text}</p>
          </div>
        )}
      </div>

      <footer className="mt-10 text-gray-500 text-sm">
        Powered by Next.js + Whisper AI
      </footer>
    </main>
  );
}
