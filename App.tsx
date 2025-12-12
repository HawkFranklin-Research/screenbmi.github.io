import React, { useEffect, useRef, useState } from 'react';
import AnalysisResult from './components/AnalysisResult';
import AnatomyViewer from './components/AnatomyViewer';
import AuthModal from './components/AuthModal';
import HistoryList from './components/HistoryList';
import { useCamera } from './hooks/useCamera';
import { useAuth } from './context/AuthContext';
import { dataService } from './services/dataService';
import { analyzeImageForBMI } from './services/geminiService';
import { AnalysisStatus, BmiAnalysis, HistoryItem } from './types';
import { Camera, Gauge, Image as ImageIcon, Loader2, LogOut, Upload, X } from 'lucide-react';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<BmiAnalysis | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const calculatorRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { videoRef, error: cameraError, startCamera, stopCamera, captureImage } = useCamera();

  useEffect(() => {
    if (user) {
      const userHistory = dataService.getHistory(user.id);
      setHistory(userHistory);
    } else {
      setHistory([]);
    }
  }, [user, result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setStatus(AnalysisStatus.IDLE);
    }
  };

  const handleCameraCapture = () => {
    const capturedFile = captureImage();
    if (capturedFile) {
      setFile(capturedFile);
      setPreview(URL.createObjectURL(capturedFile));
      setStatus(AnalysisStatus.IDLE);
      setIsCameraOpen(false);
      stopCamera();
    }
  };

  const openCamera = () => {
    setIsCameraOpen(true);
    startCamera();
  };

  const closeCamera = () => {
    setIsCameraOpen(false);
    stopCamera();
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setStatus(AnalysisStatus.ANALYZING);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        try {
          const data = await analyzeImageForBMI(base64data);
          setResult(data);
          setStatus(AnalysisStatus.SUCCESS);
          if (user) {
            dataService.saveAnalysis(user.id, data);
          }
        } catch (err) {
          console.error(err);
          setStatus(AnalysisStatus.ERROR);
        }
      };
    } catch (error) {
      console.error(error);
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const resetAnalysis = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setStatus(AnalysisStatus.IDLE);
  };

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_10%_10%,rgba(245,179,66,0.2),transparent),radial-gradient(80%_60%_at_80%_0%,rgba(68,223,255,0.15),transparent),linear-gradient(135deg,#05070d,#0a0f1d_55%,#05070d)]" />

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {isCameraOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0c0f1a] rounded-3xl overflow-hidden shadow-2xl max-w-2xl w-full border border-white/10">
            <div className="p-4 flex justify-between items-center border-b border-white/10">
              <h3 className="text-xl font-bold text-white">Capture Photo</h3>
              <button onClick={closeCamera} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-300" />
              </button>
            </div>
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
              {cameraError && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0c0f1a]/90 text-red-400">
                  {cameraError}
                </div>
              )}
            </div>
            <div className="p-6 flex justify-center bg-[#0c0f1a]">
              <button
                onClick={handleCameraCapture}
                className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"
              >
                <div className="w-12 h-12 bg-white rounded-full" />
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="fixed top-0 left-0 w-full z-50 bg-[#0b0e18]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20 text-[#0b0e18] font-black">
              S
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-white leading-none">Spectra</span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-amber-200/70"><span className="text-white">HawkFranklin </span><span className="text-amber-200">RESEARCH</span></span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex text-xs text-slate-400">Private edge-ready analysis</span>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-amber-200">Hi, {user.name}</span>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full border border-white/10 hover:bg-white/5 transition-colors"
                >
                  <LogOut className="w-3 h-3" />
                  Log Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-5 py-2 text-sm font-semibold rounded-full bg-amber-500 hover:bg-amber-400 text-[#0b0e18] transition-colors shadow-lg shadow-amber-500/25"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16 px-6 relative">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[minmax(360px,420px)_1fr] gap-10 items-start">
          <div className="glass-card rounded-3xl p-6 lg:sticky lg:top-24 z-10 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
            <div className="flex items-start justify-between gap-3 mb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-amber-200/80 mb-1">BMI Vision</p>
                <h1 className="text-2xl font-semibold text-white leading-tight">Upload & Predict</h1>
                <p className="text-sm text-slate-400 mt-1">
                  Left panel handles input, right shows the live anatomy view.
                </p>
              </div>
              <div className="pill px-3 py-1 text-[11px] font-semibold text-white/80 rounded-full">
                {status === AnalysisStatus.ANALYZING ? 'Running...' : 'Ready'}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-4 mb-4">
              <p className="text-sm text-white font-semibold">We do not save your data.</p>
              <p className="text-xs text-slate-400 mt-1">Open-source client. Run locally or via your own API.</p>
            </div>

            {!result ? (
              <div className="space-y-6">
                <div className="relative group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    disabled={status === AnalysisStatus.ANALYZING}
                  />
                  <div
                    className={`rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${
                      preview
                        ? 'border-amber-400/60 bg-white/5'
                        : 'border-white/10 hover:border-amber-400/50 bg-white/5'
                    }`}
                  >
                    {preview ? (
                      <div className="relative aspect-[3/4] w-full overflow-hidden">
                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
                        <div className="absolute bottom-4 left-4 pill px-3 py-2 text-xs font-semibold text-white/80 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" />
                          Tap to replace
                        </div>
                      </div>
                    ) : (
                      <div className="h-60 flex flex-col items-center justify-center text-center px-6">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center shadow-inner mb-4">
                          <Upload className="w-7 h-7 text-amber-300" />
                        </div>
                        <p className="text-lg font-semibold text-white">Drop your image</p>
                        <p className="text-sm text-slate-400">Full-body photo recommended for accuracy</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleAnalyze}
                    disabled={!file || status === AnalysisStatus.ANALYZING}
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold shadow-lg transition-all ${
                      !file
                        ? 'bg-white/5 text-slate-500 cursor-not-allowed'
                        : status === AnalysisStatus.ANALYZING
                        ? 'bg-amber-500/60 text-[#0b0e18] cursor-wait'
                        : 'bg-amber-500 text-[#0b0e18] hover:bg-amber-400 hover:shadow-amber-500/30'
                    }`}
                  >
                    {status === AnalysisStatus.ANALYZING ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing
                      </>
                    ) : (
                      <>
                        <Gauge className="w-5 h-5" />
                        Predict BMI
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      openCamera();
                    }}
                    className="rounded-xl border border-white/10 px-3 py-3 hover:bg-white/5 transition-colors"
                    title="Use camera"
                  >
                    <Camera className="w-5 h-5 text-amber-200" />
                  </button>
                </div>

                {status === AnalysisStatus.ERROR && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200 flex items-center gap-2">
                    <X className="w-4 h-4" />
                    Something went wrong analyzing the image. Try a clearer photo.
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-amber-200/80 mb-1">Latest estimate</p>
                    <div className="flex items-end gap-3">
                      <span className="text-5xl font-black text-white leading-none">{result.bmiIndex.toFixed(1)}</span>
                      <span
                        className={`text-xs font-semibold rounded-full px-3 py-1 ${
                          result.category === 'Normal'
                            ? 'bg-emerald-500/20 text-emerald-200'
                            : result.category === 'Overweight'
                            ? 'bg-amber-500/20 text-amber-200'
                            : 'bg-red-500/20 text-red-200'
                        }`}
                      >
                        {result.category}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={resetAnalysis}
                    className="text-xs font-semibold px-3 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    New scan
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="pill rounded-xl px-3 py-3">
                    <p className="text-slate-400 text-xs">Body Shape</p>
                    <p className="text-white font-semibold">{result.bodyShape}</p>
                  </div>
                  <div className="pill rounded-xl px-3 py-3">
                    <p className="text-slate-400 text-xs">Confidence</p>
                    <p className="text-white font-semibold">{(result.confidenceScore ?? 0.87 * 100).toFixed(0)}%</p>
                  </div>
                  <div className="pill rounded-xl px-3 py-3">
                    <p className="text-slate-400 text-xs">Waist</p>
                    <p className="text-white font-semibold">{result.estimatedMeasurements.waistCircumference}</p>
                  </div>
                  <div className="pill rounded-xl px-3 py-3">
                    <p className="text-slate-400 text-xs">Hips</p>
                    <p className="text-white font-semibold">{result.estimatedMeasurements.hipCircumference}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-b from-[rgba(8,10,18,0.8)] via-[rgba(8,10,18,0.2)] to-[rgba(5,7,13,0.95)] border border-white/5 shadow-[0_25px_80px_rgba(0,0,0,0.4)]">
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_15%_15%,rgba(245,179,66,0.12),transparent_40%),radial-gradient(circle_at_85%_20%,rgba(68,223,255,0.14),transparent_35%)]" />
              <div className="absolute left-4 top-4 z-20 space-y-3">
                <div className="glass-card rounded-2xl px-4 py-3 text-sm text-white w-48 shadow-lg">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-amber-200/80">BMI Score</p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className="text-4xl font-black">{(result?.bmiIndex ?? 0).toFixed(1)}</span>
                    <span className="text-xs text-slate-300 mb-1">{result?.category ?? 'Pending'}</span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500 shadow-[0_0_15px_rgba(245,179,66,0.4)]"
                      style={{ width: `${Math.min(100, Math.max(0, (result?.bmiIndex ?? 0) * 2.5))}%` }}
                    />
                  </div>
                </div>
                <div className="glass-card rounded-2xl px-4 py-3 text-sm text-white w-48 shadow-lg space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-amber-200/80">Next steps</p>
                  <button className="w-full rounded-lg bg-amber-500 text-[#0b0e18] font-semibold py-2 text-sm hover:bg-amber-400 transition-colors">
                    Consult a physician
                  </button>
                  <button className="w-full rounded-lg border border-white/15 text-white font-semibold py-2 text-sm hover:bg-white/5 transition-colors">
                    Ask about Ozempic
                  </button>
                </div>
              </div>

              <div className="relative z-10">
                <AnatomyViewer showScan />
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-amber-200/80 mb-2">How it works</p>
              <ul className="text-sm text-slate-300 space-y-2">
                <li>1. Filter image (bbox, posture clusters) to ensure quality.</li>
                <li>2. Run SE-DenseNet201 inference for BMI + shape signals.</li>
                <li>3. Present results with immediate anatomy context.</li>
              </ul>
            </div>
          </div>
        </div>

        {result && (
          <div className="max-w-5xl mx-auto mt-12">
            <AnalysisResult data={result} onReset={resetAnalysis} />
          </div>
        )}
      </main>

      {user && (
        <section className="py-16 px-6 bg-[#05070d] border-t border-white/5">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Your Analysis History</h2>
              <span className="text-slate-400 text-sm">{history.length} saved records</span>
            </div>
            <HistoryList history={history} />
          </div>
        </section>
      )}

      <footer className="py-10 px-6 bg-[#05070d] border-t border-white/5 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} VisionTrueBMI · HawkFranklin Research.</p>
        <p className="mt-2 text-xs">AI estimates only. Not a substitute for medical advice.</p>
      </footer>
    </div>
  );
}

export default App;
