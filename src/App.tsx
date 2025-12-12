
import React, { useState, useRef } from 'react';
import ThreeHumanoid from './components/ThreeHumanoid';
import { Upload, Camera, Loader2, RefreshCw, Smartphone, ChevronRight, X, Gauge } from 'lucide-react';

interface AnalysisResult {
    bmi: number;
    cluster: number;
    is_good_posture: boolean;
    confidence: number;
    measurements: {
        waist: number;
        hip: number;
    };
}

function App() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setResult(null);
            setError(null);
        }
    };

    const handleAnalyze = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://localhost:8000/analyze', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Analysis request failed');
            }

            const data = await response.json();
            if (data.error) {
                throw new Error(data.error);
            }
            setResult(data);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setFile(null);
        setPreview(null);
        setResult(null);
        setError(null);
    };

    return (
        <div className="flex h-screen w-screen bg-slate-950 font-inter overflow-hidden text-white relative">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-950/40 via-slate-950 to-slate-950 pointer-events-none"></div>

            {/* --- LEFT PANEL: Glassmorphism Controls (Fixed Width) --- */}
            <div className="w-[420px] h-full flex flex-col p-8 z-20 backdrop-blur-md bg-slate-900/60 border-r border-slate-800/50 shadow-2xl relative">

                {/* Header */}
                <header className="mb-8 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-cyan-500/20">V</div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
                                VisionTrue
                            </h1>
                            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Body Intelligence</p>
                        </div>
                    </div>
                </header>

                {/* Main Interactive Area */}
                <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">

                    {!result ? (
                        <>
                            <div className="space-y-2">
                                <h2 className="text-2xl font-light text-white leading-tight">
                                    Upload <br /><span className="font-bold text-cyan-400">Full Body Scan</span>
                                </h2>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    AI-powered DenseNet-201 models analyze geometry for instant BMI & posture metrics.
                                </p>
                            </div>

                            {/* Dropzone */}
                            <div className="relative group perspective-1000">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30"
                                    onChange={handleFileChange}
                                    accept="image/*"
                                />
                                <div className={`relative h - 80 rounded - 3xl border - 2 border - dashed transition - all duration - 500 flex flex - col items - center justify - center overflow - hidden
                                ${preview ? 'border-cyan-500/50 bg-slate-900/80' : 'border-slate-700 bg-slate-800/40 hover:bg-slate-800/60 hover:border-cyan-400/30'}
`}>
                                    {preview ? (
                                        <>
                                            <img src={preview} alt="Upload" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                                            <div className="z-10 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2">
                                                <RefreshCw className="w-4 h-4 text-cyan-400" />
                                                <span className="text-xs font-semibold">Change Image</span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center p-6 transform group-hover:scale-105 transition-transform duration-300">
                                            <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-slate-700 to-slate-600 rounded-full flex items-center justify-center mb-4 shadow-xl">
                                                <Upload className="w-6 h-6 text-slate-300" />
                                            </div>
                                            <p className="text-sm font-semibold text-white">Drag & Drop or Click</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Analyze Button */}
                            <button
                                onClick={handleAnalyze}
                                disabled={!file || loading}
                                className={`w - full py - 4 rounded - xl font - bold text - white shadow - lg transition - all flex items - center justify - center gap - 3
                            ${!file
                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98]'
                                    }
`}
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Gauge className="w-5 h-5" />}
                                {loading ? "Processing..." : "Run Diagnostics"}
                            </button>
                        </>
                    ) : (
                        /* Results Panel (Replaces Upload) */
                        <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">Analysis Report</h2>
                                <button onClick={reset} className="text-xs flex items-center gap-1 text-slate-400 hover:text-white transition-colors">
                                    <RefreshCw className="w-3 h-3" /> New Scan
                                </button>
                            </div>

                            {/* Primary Stat Card */}
                            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700 shadow-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Gauge className="w-24 h-24 text-white" />
                                </div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Predicted BMI</p>
                                <div className="flex items-end gap-3">
                                    <span className="text-5xl font-black text-white">{result.bmi}</span>
                                    <span className={`text - sm font - semibold mb - 2 px - 2 py - 0.5 rounded - full ${result.bmi < 25 ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'} `}>
                                        {result.bmi < 25 ? 'Normal' : 'Overweight'}
                                    </span>
                                </div>
                            </div>

                            {/* Grid Stats */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                                    <p className="text-xs text-slate-500 uppercase mb-1">Waist Est.</p>
                                    <p className="text-xl font-bold text-cyan-200">{result.measurements.waist}"</p>
                                </div>
                                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                                    <p className="text-xs text-slate-500 uppercase mb-1">Hip Est.</p>
                                    <p className="text-xl font-bold text-cyan-200">{result.measurements.hip}"</p>
                                </div>
                            </div>

                            {/* Posture Badge */}
                            <div className={`p - 4 rounded - xl border flex items - center gap - 4 ${result.is_good_posture ? 'bg-green-900/10 border-green-500/20' : 'bg-red-900/10 border-red-500/20'} `}>
                                <div className={`w - 10 h - 10 rounded - full flex items - center justify - center ${result.is_good_posture ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'} `}>
                                    {result.is_good_posture ? <span className="text-lg">✓</span> : <span className="text-lg">!</span>}
                                </div>
                                <div>
                                    <p className={`font - bold ${result.is_good_posture ? 'text-green-400' : 'text-red-400'} `}>
                                        {result.is_good_posture ? 'Optimal Posture' : 'Improvement Needed'}
                                    </p>
                                    <p className="text-xs text-slate-400">Cluster ID: #{result.cluster}</p>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                {/* Footer */}
                <div className="pt-6 border-t border-slate-800/50 text-center">
                    <p className="text-[10px] text-slate-600">HawkFranklin Research | DigitalScale v2.5</p>
                </div>
            </div>

            {/* --- RIGHT PANEL: 3D Canvas (Expands to fill) --- */}
            <div className="flex-1 h-full relative z-10">
                {/* Visualizer */}
                <ThreeHumanoid className="w-full h-full" />

                {/* Overlay Elements */}
                <div className="absolute bottom-10 right-10 text-right pointer-events-none select-none">
                    <h2 className="text-8xl font-black text-white/5 tracking-tighter">VISION</h2>
                </div>
            </div>

        </div>
    );
}

export default App;

