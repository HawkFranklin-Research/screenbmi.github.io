import React from 'react';
import { HistoryItem } from '../types';

interface HistoryListProps {
  history: HistoryItem[];
}

const HistoryList: React.FC<HistoryListProps> = ({ history }) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-10 bg-slate-800/30 rounded-2xl border border-slate-700/50">
        <p className="text-slate-400">No analysis history found. Start your first scan!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {history.map((item) => (
        <div key={item.id} className="bg-slate-800/50 border border-slate-700 p-5 rounded-xl hover:border-cyan-500/50 transition-colors">
          <div className="flex justify-between items-start mb-3">
            <div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                item.analysis.category === 'Normal' ? 'bg-green-500/20 text-green-400' : 
                item.analysis.category === 'Overweight' ? 'bg-orange-500/20 text-orange-400' : 
                'bg-red-500/20 text-red-400'
              }`}>
                {item.analysis.category}
              </span>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              {new Date(item.date).toLocaleDateString()}
            </span>
          </div>
          
          <div className="flex items-baseline space-x-2 mb-4">
            <span className="text-3xl font-bold text-white">{item.analysis.bmiIndex.toFixed(1)}</span>
            <span className="text-sm text-slate-400">BMI</span>
          </div>

          <div className="space-y-1 text-sm text-slate-300">
            <div className="flex justify-between">
              <span>Body Shape:</span>
              <span className="text-white">{item.analysis.bodyShape}</span>
            </div>
            <div className="flex justify-between">
              <span>Waist:</span>
              <span className="text-white">{item.analysis.estimatedMeasurements.waistCircumference}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HistoryList;