"use client";

import { useState } from "react";
import { Send } from "lucide-react";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
}

export default function CompletionPage() {

  const [input, setInput] = useState("");
  const [botmessage, setBotMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const handleSend =async () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setInput("");
    try{
    const response=await fetch('/api/completion',{
      method:'POST',
      headers:{
        'Content-Type':'application/json'
      },
      body:JSON.stringify({message:input})
    });
    const data=await response.json();
    if(!response.ok){
      throw new Error(data.error || 'Something went wrong');
    }
    setBotMessage(data.text);

    }catch(err){
      console.log(err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }finally{
      setIsLoading(false);
    }




  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="flex flex-col w-full max-w-md mx-auto h-[600px] border border-gray-300 rounded-2xl shadow-md overflow-hidden bg-white">
      {/* Header */}
      <div className="bg-indigo-600 text-white text-center py-3 font-semibold text-lg">
        Simple Chat
      </div>
      {error ? <div className="p-4 bg-red-100 text-red-800">{error}</div> : null}
         {isLoading ? <>Loading</>:null }
 
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {
            botmessage ? <div className="p-4 bg-gray-100 text-gray-800">{botmessage}</div> : null
         }
      </div>

      {/* Input Box */}
      <div className="flex items-center border-t border-gray-200 p-3 bg-white">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Type a message..."
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={handleSend}
          disabled={isLoading}
          className="ml-2 p-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
