"use client";

import { Send, StopCircle, Paperclip } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";

export default function StreamText() {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/multi-modal-chat",
    }),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !files?.length) return;

  sendMessage({ text: input,files: files || undefined });

    setInput("");
    setFiles(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
                  if (part.type === "file" && part.mediaType?.startsWith("image/")) {
                    return (
                      <Image
                        key={i}
                        src={part.url}
                        alt={part.filename || "uploaded image"}
                        width={300}
                        height={300}
                        className="max-w-full h-auto rounded-md mt-2"
                      />
                    );
                  }
                  if (part.type === "file" && part.mediaType?.startsWith("application/pdf")) {
                    return <iframe key={i} src={part.url} width="100%" height="500px" className="mt-2 rounded-md border border-gray-300" title={part.filename}> </iframe>;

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
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          {/* File Upload */}
          <div className="flex items-center gap-3 text-sm text-gray-700">
            <label
              htmlFor="file-upload"
              className="flex items-center gap-2 cursor-pointer hover:text-indigo-600"
            >
              <Paperclip size={16} />
              <span>Attach file</span>
            </label>
            <input
              id="file-upload"
              type="file"
              multiple
              ref={fileInputRef}
              onChange={(e) => setFiles(e.target.files)}
              className="hidden"
            />
            {files?.length ? (
              <span className="text-gray-600 text-xs truncate">
                {files.length} file(s) selected
              </span>
            ) : (
              <span className="text-gray-400 text-xs">No file selected</span>
            )}
          </div>

          {/* Message Input + Send Button */}
          <div className="flex items-center gap-2">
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
          </div>

          <p className="text-[11px] text-gray-400 text-center">
            You can also upload a file
          </p>
        </form>
      </div>
    </div>
  );
}
