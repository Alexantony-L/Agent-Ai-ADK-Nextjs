"use client";

import { Send, StopCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

export default function ToolsChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({api:"/api/tools"}),
  });
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    await sendMessage({ text: input });
    setInput("");
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  return (
    <div className="flex flex-col w-full max-w-md mx-auto h-[600px] border border-gray-200 rounded-2xl shadow-xl overflow-hidden bg-gradient-to-br from-white via-gray-50 to-gray-100">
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

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <span className="text-xs text-gray-500 mb-1 font-medium">
                {msg.role === "user" ? "You" : "AI"}
              </span>
              <div
                className={`p-3 rounded-2xl max-w-[80%] shadow-sm whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-indigo-100 text-gray-900 rounded-br-none"
                    : "bg-gray-200 text-gray-900 rounded-bl-none"
                }`}
              >
                {msg.parts.map((part, i) => {
                  if (part.type === "text") {
                    return <span key={i}>{part.text}</span>;
                  }
                  return null;
                })}
              </div>
            </div>
          </div>
        ))}

        {(status === "submitted" || status === "streaming") && (
          <div className="text-gray-500 text-center italic animate-pulse">
            Thinking...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Box */}
      <div className="border-t border-gray-200 bg-white p-3">
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={status !== "ready"}
            placeholder="Type a message..."
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
          />

          {status === "ready" ? (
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
