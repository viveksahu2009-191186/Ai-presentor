
import React from 'react';
import { FreeTierAPI } from '../types';

interface ResourceListProps {
  apis: FreeTierAPI[];
  sources: { title: string; uri: string }[];
  onToggleExhausted: (id: string) => void;
  onBack: () => void;
}

const ResourceList: React.FC<ResourceListProps> = ({ apis, sources, onToggleExhausted, onBack }) => {
  return (
    <div className="max-w-5xl mx-auto mt-8 p-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white">Free Tier AI Directory</h2>
          <p className="text-slate-400 mt-2">Discover powerful AI tools you can start using for free today.</p>
        </div>
        <button 
          onClick={onBack}
          className="bg-slate-800 hover:bg-slate-700 px-6 py-2 rounded-xl transition-all font-medium"
        >
          Back to Home
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {apis.map((api) => (
          <div 
            key={api.id}
            className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col h-full
              ${api.isExhausted 
                ? 'bg-red-950/20 border-red-500/50 text-red-200 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                : 'bg-slate-800 border-slate-700 hover:border-blue-500/50 hover:shadow-xl'
              }
            `}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className={`text-xl font-bold ${api.isExhausted ? 'text-red-400' : 'text-white'}`}>{api.name}</h3>
              <div className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest
                ${api.isExhausted ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'}
              `}>
                {api.isExhausted ? 'Tier Completed' : 'Free Tier'}
              </div>
            </div>
            
            <p className={`text-sm mb-6 flex-grow ${api.isExhausted ? 'text-red-300/70' : 'text-slate-400'}`}>
              {api.description}
            </p>

            <div className="flex items-center gap-3 mt-auto">
              <a 
                href={api.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className={`flex-1 py-2 rounded-lg text-center text-sm font-bold transition-all
                  ${api.isExhausted 
                    ? 'bg-red-900/40 text-red-400 hover:bg-red-900/60' 
                    : 'bg-blue-600 text-white hover:bg-blue-500'
                  }
                `}
              >
                Visit Site
              </a>
              <button
                onClick={() => onToggleExhausted(api.id)}
                title={api.isExhausted ? "Mark as Active" : "Mark as Tier Completed"}
                className={`p-2 rounded-lg border transition-all
                  ${api.isExhausted 
                    ? 'border-red-500/50 text-red-400 hover:bg-red-500 hover:text-white' 
                    : 'border-slate-600 text-slate-400 hover:border-red-500/50 hover:text-red-400'
                  }
                `}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {api.isExhausted ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 p-6 bg-slate-900/50 rounded-2xl border border-slate-800">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Grounding Sources</h4>
        <div className="flex flex-wrap gap-4">
          {sources.map((source, idx) => (
            <a 
              key={idx}
              href={source.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:text-blue-300 underline decoration-blue-400/30 underline-offset-4"
            >
              {source.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResourceList;
