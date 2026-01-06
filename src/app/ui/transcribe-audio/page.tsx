"use client";

import { useState, useRef } from "react";

interface TranscriptResult {
  text: string;
  segments?: Array<{ start: number; end: number; text: string }>;
  language?: string;
  durationInSeconds?: number;
}

export default function TranscribeAudioPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTranscript(null);
      setError(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select an audio file");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("audio", selectedFile);

      const response = await fetch("/api/transcribe-audio", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to transcribe audio");
      }

      const data = await response.json();
      setTranscript(data);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Error transcribing audio:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setTranscript(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex flex-col w-full max-w-md mx-auto py-8">
      {/* Header */}
      <div className="mb-6 p-4 bg-indigo-600 text-white rounded-lg shadow-md text-center">
        <h2 className="font-semibold text-lg">🎤 Audio Transcription</h2>
        <p className="text-sm mt-1">Upload an audio file and get the transcription instantly</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md shadow-sm text-center">
          {error}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="mb-4 p-4 bg-gray-100 dark:bg-zinc-800 rounded-md shadow-sm text-center animate-pulse">
          Transcribing audio...
        </div>
      )}

      {/* Transcript */}
      {transcript && !isLoading && (
        <div className="mb-6 p-4 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-gray-200 dark:border-zinc-700">
          <h3 className="font-semibold mb-2 text-indigo-600">Transcript</h3>
          <p className="whitespace-pre-wrap mb-2">{transcript.text}</p>
          <div className="flex flex-wrap gap-2">
            {transcript.language && (
              <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-800 rounded-full">
                Language: {transcript.language}
              </span>
            )}
            {transcript.durationInSeconds && (
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                Duration: {transcript.durationInSeconds.toFixed(1)}s
              </span>
            )}
          </div>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 bg-gray-50 dark:bg-zinc-950 p-4 rounded-xl shadow-md border border-gray-200 dark:border-zinc-800"
      >
        {selectedFile && (
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>Selected: {selectedFile.name}</span>
            <button
              type="button"
              onClick={resetForm}
              className="text-red-500 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
            id="audio-upload"
          />
          <label
            htmlFor="audio-upload"
            className="flex-1 p-2 border border-gray-300 dark:border-zinc-700 rounded-full cursor-pointer text-center bg-white dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 shadow-sm"
          >
            {selectedFile ? "Change file" : "Select audio file"}
          </label>
          <button
            type="submit"
            disabled={isLoading || !selectedFile}
            className="px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Transcribe
          </button>
        </div>
      </form>
    </div>
  );
}
