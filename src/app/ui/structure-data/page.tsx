"use client";

import { Send, StopCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { recipeSchema } from "@/app/api/structured-data/schema";

export default function StructureData() {
  const [dishName, setDishName] = useState("");

  const { submit, object, error, stop, isLoading } = useObject({
    api: "/api/structured-data",
    schema: recipeSchema,
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;
    await submit({ dish: dishName });
    setDishName("");
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [object, isLoading]);

  return (
    <div className="flex flex-col w-full max-w-md mx-auto h-[620px] border border-gray-200 rounded-2xl shadow-xl overflow-hidden bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-indigo-600 text-white text-center py-4 font-semibold text-lg shadow">
        🍳 AI Recipe Generator
      </div>

      {/* Output Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-6 text-sm">
        {error && (
          <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
            {error instanceof Error ? error.message : String(error)}
          </div>
        )}

        {/* Recipe Card */}
        {object?.recipe && (
          <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition p-5 border border-gray-100">
            {/* Recipe Name */}
            <h2 className="text-xl font-bold text-indigo-700 mb-3 text-center">
              {object.recipe.name}
            </h2>

            {/* Ingredients */}
            {object.recipe.ingredients && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">
                  🧂 Ingredients
                </h3>
                <div className="flex flex-wrap gap-2">
                  {object.recipe.ingredients.map((ing, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full shadow-sm"
                    >
                      {ing?.name}
                      {ing?.amount && (
                        <span className="text-gray-500"> — {ing.amount}</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Steps */}
            {object.recipe.steps && (
              <div className="mt-3">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">
                  👨‍🍳 Instructions
                </h3>
                <ol className="space-y-2">
                  {object.recipe.steps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 bg-gray-50 border border-gray-100 rounded-lg p-2 hover:bg-gray-100 transition"
                    >
                      <span className="flex-shrink-0 w-5 h-5 bg-indigo-600 text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-gray-800 leading-snug">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {isLoading && (
          <div className="text-gray-500 text-center italic animate-pulse">
            Generating your recipe card...
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Section */}
      <div className="border-t border-gray-200 bg-white p-3">
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            placeholder="Enter a dish name (e.g. 'Paneer Butter Masala')"
            disabled={isLoading}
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
