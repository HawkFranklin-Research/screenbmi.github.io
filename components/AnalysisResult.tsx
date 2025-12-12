import React from 'react';
import { BmiAnalysis } from '../types';
import { ResponsiveContainer, RadialBarChart, RadialBar, Legend, Tooltip } from 'recharts';

interface AnalysisResultProps {
  data: BmiAnalysis;
  onReset: () => void;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, onReset }) => {
  
  // Format data for Recharts
  const chartData = [
    {
      name: 'BMI',
      uv: data.bmiIndex,
      fill: data.bmiIndex < 18.5 ? '#facc15' : data.bmiIndex < 25 ? '#22c55e' : data.bmiIndex < 30 ? '#f97316' : '#ef4444',
    }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl p-8 shadow-2xl animate-fade-in-up">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Col: BMI Score & Category */}
        <div className="flex flex-col items-center justify-center space-y-4">
            <h2 className="text-2xl font-bold text-white tracking-wide">BMI ESTIMATION</h2>
            <div className="relative h-64 w-full flex items-center justify-center">
                 <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart 
                        cx="50%" 
                        cy="50%" 
                        innerRadius="60%" 
                        outerRadius="100%" 
                        barSize={20} 
                        data={chartData} 
                        startAngle={180} 
                        endAngle={0}
                    >
                        <RadialBar
                            background
                            dataKey="uv"
                            cornerRadius={10}
                        />
                    </RadialBarChart>
                 </ResponsiveContainer>
                 <div className="absolute inset-0 flex flex-col items-center justify-center mt-12">
                    <span className="text-6xl font-black text-white">{data.bmiIndex.toFixed(1)}</span>
                    <span className={`text-lg font-semibold px-3 py-1 rounded-full mt-2 ${
                        data.category === 'Normal' ? 'bg-green-500/20 text-green-400' : 
                        data.category === 'Overweight' ? 'bg-orange-500/20 text-orange-400' : 
                        'bg-red-500/20 text-red-400'
                    }`}>
                        {data.category}
                    </span>
                 </div>
            </div>
            <p className="text-slate-400 text-sm text-center italic">{data.disclaimer}</p>
        </div>

        {/* Right Col: Details & Measurements */}
        <div className="space-y-6">
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700">
                <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-4">Estimated Metrics</h3>
                <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                        <span className="text-slate-300">Body Shape</span>
                        <span className="text-white font-medium">{data.bodyShape}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                        <span className="text-slate-300">Shoulders</span>
                        <span className="text-white font-medium">{data.estimatedMeasurements.shoulderWidth}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                        <span className="text-slate-300">Waist</span>
                        <span className="text-white font-medium">{data.estimatedMeasurements.waistCircumference}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2">
                        <span className="text-slate-300">Hips</span>
                        <span className="text-white font-medium">{data.estimatedMeasurements.hipCircumference}</span>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700">
                <h3 className="text-emerald-400 text-sm font-bold uppercase tracking-wider mb-2">AI Health Tips</h3>
                <ul className="list-disc list-inside space-y-2 text-slate-300 text-sm">
                    {data.healthTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                    ))}
                </ul>
            </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <button 
            onClick={onReset}
            className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-full font-semibold transition-colors shadow-lg"
        >
            Analyze Another Image
        </button>
      </div>
    </div>
  );
};

export default AnalysisResult;