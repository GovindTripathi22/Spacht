import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from "./auth";
import axios from 'axios';
import clsx from 'clsx';

function App() {
  const [status, setStatus] = useState('idle'); // idle, uploading, analyzed
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [recentUploads, setRecentUploads] = useState([]);
  const { user } = useUser();

  const fetchRecentUploads = async () => {
    try {
      const res = await axios.get('http://localhost:8000/recent-uploads');
      setRecentUploads(res.data);
    } catch (err) {
      console.error("Failed to fetch recent uploads", err);
    }
  };

  useEffect(() => {
    fetchRecentUploads();
  }, []);

  // File Upload Handler
  const onDrop = async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setStatus('uploading');
    setLoadingProgress(0);

    // Simulate progress bar while waiting
    const progressInterval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 200);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:8000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(progressInterval);
      setLoadingProgress(100);

      // Refresh recent uploads
      fetchRecentUploads();

      // Short delay to show 100%
      setTimeout(() => {
        setAnalysisResult(response.data);
        setStatus('analyzed');
      }, 500);

    } catch (error) {
      console.error("Upload failed", error);
      alert("Upload failed. Please ensure the backend is running.");
      setStatus('idle');
      clearInterval(progressInterval);
    }
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpeg', '.jpg'] },
    noClick: true
  });

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display text-white overflow-x-hidden antialiased selection:bg-primary/30">

      {/* Header */}
      <header className="w-full border-b border-surface-border bg-surface-dark/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/20 text-primary">
                <span className="material-symbols-outlined text-2xl">gavel</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-white">s p a̱ c h t</h1>
            </div>
            <div className="flex items-center gap-4">
              <SignedIn>
                <div className="hidden md:flex items-center gap-2">
                  <button className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-white/10 hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[20px]">help</span>
                  </button>
                  <button className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-white/10 hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[20px]">settings</span>
                  </button>
                </div>
                <div className="h-6 w-px bg-surface-border hidden md:block"></div>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-9 w-9 border-2 border-surface-border hover:border-primary transition-colors"
                    }
                  }}
                />
              </SignedIn>
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="text-sm font-medium text-white bg-primary hover:bg-primary-hover px-4 py-2 rounded-lg transition-colors">
                    Sign In
                  </button>
                </SignInButton>
              </SignedOut>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-start pt-12 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-4xl flex flex-col gap-8">

          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Simplify Legal Code
            </h2>
            <p className="text-text-secondary text-base md:text-lg max-w-2xl mx-auto">
              Upload contracts, briefs, or case files for an instant, plain-English simplified summary.
            </p>
          </div>

          <div className="bg-surface-dark rounded-xl border border-surface-border p-1 shadow-2xl shadow-black/50">

            {/* Upload / Loading / Results Area */}
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 bg-clip-text text-transparent bg-gradient-to-br from-slate-900 via-slate-700 to-slate-500 pb-1 drop-shadow-sm">
              Document Intelligence
            </h2>
            <p className="text-slate-700 text-base md:text-lg max-w-2xl mx-auto font-light drop-shadow-sm">
              Upload contracts, briefs, or case files for instant <span className="text-primary font-medium border-b border-primary/20 pb-0.5">AI-powered analysis</span>.
            </p>
          </div>

          {/* Dynamic Card Area (Upload vs Result) */}
          <div className="bg-white/60 rounded-3xl border border-white/80 p-1.5 shadow-2xl shadow-indigo-100/50 backdrop-blur-xl relative overflow-hidden group/card">
            <div className="absolute inset-0 bg-premium-sheen opacity-0 group-hover/card:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

            <div className="w-full min-h-[24rem] rounded-2xl border-2 border-slate-300 bg-white/70 shadow-inner-lg transition-all duration-300 relative overflow-hidden">

              {/* 1. UPLOAD STATE */}
              {!file && !isAnalyzing && (
                <div {...getRootPropsNewTheme()} className={clsx(
                  "flex flex-col items-center justify-center w-full h-full min-h-[24rem] cursor-pointer transition-colors hover:bg-white/90 hover:border-primary/40",
                  isDragActiveNewTheme ? "bg-emerald-50/50 border-primary" : "border-dashed"
                )}>
                  <input {...getInputPropsNewTheme()} />
                  <div className="mb-8 h-24 w-24 rounded-full bg-gradient-to-b from-slate-50 to-white border border-slate-100 flex items-center justify-center shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] relative group-hover:scale-105 transition-transform duration-300">
                    {isDragActiveNewTheme && <div className="absolute inset-0 rounded-full border-[3px] border-primary/10 border-t-primary animate-spin shadow-glow"></div>}
                    <div className="absolute inset-2 rounded-full bg-white flex items-center justify-center shadow-inner">
                      <span className="material-symbols-outlined text-5xl text-primary drop-shadow-sm">cloud_upload</span>
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="font-medium text-slate-700 tracking-wide">
                      {isDragActiveNewTheme ? "Drop file here..." : "Drag & Drop PDF or Image"}
                    </p>
                    <p className="text-xs text-slate-400">Up to 10MB • Secure Processing</p>
                  </div>
                </div>
              )}

              {/* 2. ANALYZING STATE */}
              {file && isAnalyzing && (
                <div className="flex flex-col items-center justify-center w-full h-full min-h-[24rem] border-dashed border-primary/30 bg-emerald-50/30">
                  <div className="w-full max-w-md px-8 space-y-6">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded bg-indigo-50 text-indigo-500">
                          <span className="material-symbols-outlined text-lg animate-pulse">description</span>
                        </div>
                        <span className="font-medium text-slate-700 tracking-wide">{file.name}</span>
                      </div>
                      <span className="text-primary font-bold tracking-wider text-xs bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md">Processing...</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden shadow-inner ring-1 ring-black/5">
                      <div className="h-full bg-gradient-to-r from-emerald-500 via-primary to-teal-400 rounded-full relative shadow-[0_0_10px_rgba(16,185,129,0.3)] w-2/3 animate-pulse">
                        <div className="absolute inset-0 bg-white/30 w-full animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
                      </div>
                    </div>
                    <p className="text-center text-xs text-slate-600 font-medium tracking-wide uppercase">AI Analysis in Progress...</p>
                  </div>
                </div>
              )}

              {/* 3. RESULT STATE */}
              {analysisResult && (
                <div className="flex flex-col w-full h-full p-6 bg-white/40 overflow-y-auto">
                  {/* Header of Result */}
                  <div className="flex items-start justify-between mb-6 pb-4 border-b border-slate-200/60">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">verified</span>
                        Analysis Complete
                      </h3>
                      {/* Smart Renaming Badge */}
                      {analysisResult.smart_filename && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs text-slate-500">Suggested Name:</span>
                          <span className="text-xs font-bold text-primary bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                            {analysisResult.smart_filename}
                          </span>
                        </div>
                      )}
                    </div>
                    <button onClick={() => { setAnalysisResult(null); setFile(null); }} className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">close</span> Close
                    </button>
                  </div>

                  {/* Toolbar */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    <button className="flex items-center gap-1 text-xs bg-white border border-slate-200 hover:border-primary/50 text-slate-600 hover:text-primary px-3 py-1.5 rounded-full shadow-sm transition-all"
                      onClick={() => {
                        let cleanText = analysisResult.summary.replace(/[*_]/g, '');
                        if (cleanText.includes("EXTRACTED CONTENT")) cleanText = cleanText.split("EXTRACTED CONTENT")[1];
                        const msg = new SpeechSynthesisUtterance(cleanText);
                        window.speechSynthesis.speak(msg);
                      }}
                    >
                      <span className="material-symbols-outlined text-sm">volume_up</span> Listen
                    </button>

                    <button className="flex items-center gap-1 text-xs bg-white border border-slate-200 hover:border-red-400 text-slate-600 hover:text-red-500 px-3 py-1.5 rounded-full shadow-sm transition-all"
                      onClick={() => window.speechSynthesis.cancel()}
                    >
                      <span className="material-symbols-outlined text-sm">stop_circle</span> Stop
                    </button>

                    <button className="flex items-center gap-1 text-xs bg-white border border-slate-200 hover:border-primary/50 text-slate-600 hover:text-primary px-3 py-1.5 rounded-full shadow-sm transition-all"
                      onClick={() => alert("Redacted View Active")}
                    >
                      <span className="material-symbols-outlined text-sm">visibility_off</span> Redact PII
                    </button>
                  </div>

                  {/* Warnings */}
                  {analysisResult.jurisdiction !== "Unknown" && (
                    <div className="mb-6 bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                      <span className="material-symbols-outlined text-amber-500">gavel</span>
                      <div>
                        <h4 className="text-sm font-bold text-amber-600">Jurisdiction Detected: {analysisResult.jurisdiction}</h4>
                        <p className="text-xs text-slate-500">Ensure this matches your local laws.</p>
                      </div>
                    </div>
                  )}

                  {/* Content */}
                  <div className="bg-white/60 p-6 rounded-xl border border-white shadow-sm flex-grow">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Simplified Explanation</h4>
                    <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-body">
                      {analysisResult.summary}
                    </div>
                  </div>

                  {/* Chat */}
                  <ChatComponent />

                </div>
              )}

            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-emerald-800 bg-emerald-50/90 py-2.5 px-6 rounded-full mx-auto border border-emerald-100 shadow-md shadow-emerald-100/50 backdrop-blur-sm -mt-2 z-20 relative">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span className="text-xs font-medium tracking-wide">End-to-end encrypted</span>
          </div>

          {/* Recent Uploads */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-5 px-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] drop-shadow-sm">Recent Uploads</h3>
              <button className="text-primary text-xs hover:text-primary-hover hover:underline font-medium transition-colors flex items-center gap-1">
                View All Files <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentUploads.length === 0 ? (
                <div className="col-span-2 text-center p-8 bg-white/40 border border-dashed border-slate-300 rounded-2xl text-slate-400 text-sm">
                  No recent files to show.
                </div>
              ) : (
                recentUploads.map((file, idx) => (
                  <div key={idx} className="group flex items-center p-4 rounded-2xl border border-white/60 bg-white/60 hover:bg-white/80 hover:border-indigo-200 transition-all hover:shadow-premium hover:-translate-y-0.5 cursor-pointer backdrop-blur-md">
                    <div className="h-12 w-12 flex-shrink-0 rounded-xl bg-blue-50 text-blue-500 ring-1 ring-inset ring-blue-100 flex items-center justify-center mr-4 shadow-sm">
                      <span className="material-symbols-outlined text-2xl">description</span>
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate group-hover:text-primary transition-colors">{file.filename}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                        <span className="bg-slate-200/50 px-1.5 rounded text-[10px] text-slate-600">{file.size}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-400"></span>
                        <span>{file.time}</span>
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </main>

      <footer className="w-full py-8 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-slate-50/80 backdrop-blur-md relative z-10">
        <p>© 2024 s p a̱ c h t Systems. All rights reserved.</p>
      </footer>
    </div>
  );
}

// Sub-component for Chat (Styled)
function ChatComponent() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/chat', { question: query });
      setAnswer(res.data.answer);
    } catch (err) {
      setAnswer("Error: Could not reach the chat server.");
    }
    setLoading(false);
  };

  return (
    <div className="mt-6 bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-inner">
      <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
        <span className="material-symbols-outlined text-indigo-500">chat</span> Chat with Document
      </h4>
      <div className="flex gap-2 relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
          placeholder="Ask specific questions..."
          className="flex-grow bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all shadow-sm placeholder:text-slate-400"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm shadow-indigo-200 disabled:opacity-50 disabled:shadow-none"
        >
          {loading ? "..." : "Ask"}
        </button>
      </div>
      {answer && (
        <div className="mt-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-600 leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">{answer}</p>
        </div>
      )}
    </div>
  );
}

export default App;
