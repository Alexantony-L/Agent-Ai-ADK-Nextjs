"use client";

import { Send, StopCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function GenerateImage() {
  const [prompt, setPrompt] = useState("");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleSubmitImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsLoading(true);
    setImageSrc(null);
    setError(null);

    try {
      const response = await fetch("/api/generate-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong");

      setImageSrc(`data:image/png;base64,${data}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [imageSrc, isLoading]);

  return (
    <div className="flex flex-col w-full max-w-md mx-auto h-[650px] border border-gray-200 rounded-2xl shadow-lg overflow-hidden bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-indigo-600 text-white text-center py-4 font-semibold text-lg shadow">
        🎨 AI Image Generator
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-sm">
        {error && (
          <div className="p-3 bg-red-100 text-red-700 rounded-md shadow text-sm">
           {error instanceof Error ? error.message : String(error)}
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center items-center mt-10">
            <div className="w-64 h-64 bg-gray-200 animate-pulse rounded-md flex items-center justify-center text-gray-400">
              Generating Image...
            </div>
          </div>
        )}

        {imageSrc && !isLoading && (
          <div className="flex flex-col items-center mt-4 bg-white shadow-md rounded-lg p-3">
            <p className="text-gray-600 text-sm mb-2">Prompt: {prompt}</p>
            <Image
              src={imageSrc}
              alt="Generated Image"
              width={300}
              height={300}
              className="rounded-md shadow-md"
            />
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Box */}
      <div className="border-t border-gray-200 bg-white p-3">
        <form
          onSubmit={handleSubmitImage}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
            placeholder="Enter prompt..."
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
          />

          {!isLoading ? (
            <button
              type="submit"
              className="p-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition"
            >
              <Send size={18} />
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="p-2 rounded-full bg-gray-400 text-white cursor-not-allowed"
            >
              <StopCircle size={18} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
