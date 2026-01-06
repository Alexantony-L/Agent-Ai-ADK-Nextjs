"use client";

import { useCompletion } from "@ai-sdk/react";
import { Send, StopCircle } from "lucide-react";
import { useEffect, useRef } from "react";

export default function StreamText() {
  const {
    input,
    handleInputChange,
    handleSubmit,
    completion,
    isLoading,
    error,
    stop,
    setInput,
  } = useCompletion({
    api: "/api/stream",
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [completion, isLoading]);

  return (
    <div className="flex flex-col w-full max-w-md mx-auto h-[600px] border border-gray-200 rounded-2xl shadow-lg overflow-hidden bg-gradient-to-br from-white to-gray-50">
      {/* Header */}
      <div className="bg-indigo-600 text-white text-center py-4 font-semibold text-lg shadow">
        💬 Simple Chat
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-sm">
        {error && (
          <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
            {error instanceof Error ? error.message : String(error)}
          </div>
        )}

        {completion ? (
          <div className="bg-gray-100 text-gray-900 p-3 rounded-lg max-w-[85%] shadow-sm whitespace-pre-wrap">
            {completion}
          </div>
        ) : (
          <div className="text-gray-400 text-center mt-20">
            Start chatting with AI 🤖
          </div>
        )}

        {isLoading && (
          <div className="text-gray-500 text-center italic animate-pulse">
            Thinking...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Box */}
      <div className="border-t border-gray-200 bg-white p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(e);
            setInput("");
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            disabled={isLoading}
            placeholder="Type a message..."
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
              onClick={stop}
              className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700 transition"
            >
              <StopCircle size={18} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
