"use client";

import { useState, useRef } from "react";

interface PredictionResult {
  headline: string;
  prediction: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("cv", file);

    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Future Me</h1>
          <p className="text-lg text-slate-500">
            Upload your CV and discover where your career is heading
          </p>
        </div>

        {!result && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div
              className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center cursor-pointer hover:border-slate-400 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.text"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {file ? (
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-slate-500 font-medium">
                    Click to upload your CV
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    PDF or text file
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!file || loading}
              className="w-full py-3 px-6 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Predicting your future..." : "See My Future"}
            </button>
          </form>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-8 animate-[fadeIn_0.5s_ease-in]">
            <div className="text-center p-8 bg-gradient-to-br from-slate-900 to-slate-700 rounded-2xl text-white">
              <p className="text-xs uppercase tracking-widest text-slate-300 mb-3">
                Your Future Awaits
              </p>
              <h2 className="text-2xl font-bold leading-snug">
                {result.headline}
              </h2>
            </div>

            <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-sm uppercase tracking-widest text-slate-400 mb-4">
                5-Year Career Prediction
              </h3>
              <div className="prose prose-slate max-w-none">
                {result.prediction.split("\n").map((para, i) =>
                  para.trim() ? (
                    <p key={i} className="text-slate-600 leading-relaxed mb-4">
                      {para}
                    </p>
                  ) : null
                )}
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-3 px-6 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
            >
              Try Another CV
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
