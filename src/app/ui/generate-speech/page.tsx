'use client';

import { useState, useRef, useEffect } from 'react';
import { Download, RefreshCw, Volume2 } from 'lucide-react';

export default function GenerateSpeechPage() {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAudio, setHasAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault();
      setIsLoading(true);
      setError(null);
      setHasAudio(false);

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }

      const response = await fetch('/api/generate-speech', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) throw new Error('Failed to generate speech');

      const blob = await response.blob();
      audioUrlRef.current = URL.createObjectURL(blob);
      audioRef.current = new Audio(audioUrlRef.current);

      // Event listeners for animation
      audioRef.current.onplay = () => setIsPlaying(true);
      audioRef.current.onpause = () => setIsPlaying(false);
      audioRef.current.onended = () => setIsPlaying(false);

      setHasAudio(true);
      audioRef.current.play();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setHasAudio(false);
    } finally {
      setIsLoading(false);
    }
  };

  const replayAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  const downloadAudio = () => {
    if (audioUrlRef.current) {
      const a = document.createElement('a');
      a.href = audioUrlRef.current;
      a.download = `speech-${Date.now()}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-6 transition-all duration-200">
        <h1 className="text-3xl font-semibold text-gray-800 mb-6 text-center">
          🗣️ Text to Speech Generator
        </h1>

        {error && (
          <div className="bg-red-100 text-red-700 border border-red-200 p-3 mb-4 rounded-md text-sm">
            {error}
          </div>
        )}

        {hasAudio && !isLoading && (
          <div className="flex flex-col items-center mb-5 space-y-3">
            {/* Animated bars when playing */}
            {isPlaying && (
              <div className="flex items-end justify-center space-x-1 h-10">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 bg-blue-500 rounded animate-sound-bar`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            )}

            <div className="flex justify-center gap-3">
              <button
                onClick={replayAudio}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-transform hover:scale-[1.03]"
              >
                <Volume2 className="w-4 h-4" /> Replay
              </button>
              <button
                onClick={downloadAudio}
                className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-transform hover:scale-[1.03]"
              >
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            rows={5}
            placeholder="Enter text to convert to speech..."
          />

          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className={`w-full flex items-center justify-center gap-2 font-medium text-white rounded-lg py-3 transition-all shadow-sm ${
              isLoading || !text.trim()
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02]'
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" /> Generate Speech
              </>
            )}
          </button>
        </form>
      </div>

      {/* Custom CSS for animation */}
      <style jsx>{`
        @keyframes soundBar {
          0% {
            height: 20%;
            opacity: 0.8;
          }
          50% {
            height: 100%;
            opacity: 1;
          }
          100% {
            height: 20%;
            opacity: 0.8;
          }
        }

        .animate-sound-bar {
          animation: soundBar 0.8s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
