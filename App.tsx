
import React, { useState, useEffect } from 'react';
import { AppState, PresentationData, FreeTierAPI, InputMedia } from './types';
import { gemini } from './services/geminiService';
import InputForm from './components/InputForm';
import Player from './components/Player';
import ResourceList from './components/ResourceList';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [data, setData] = useState<PresentationData | null>(null);
  const [apis, setApis] = useState<FreeTierAPI[]>([]);
  const [sources, setSources] = useState<{title: string, uri: string}[]>([]);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleStartProcess = async (userInput: string, media: InputMedia[]) => {
    if (typeof window !== 'undefined' && (window as any).aistudio) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }

    try {
      setError(null);
      setState(AppState.PLANNING);
      setLoadingMsg('Analyzing data and labeling media...');
      
      const plan = await gemini.planPresentation(userInput, media);
      setData(plan);
      
      const updatedScenes = [...plan.scenes];

      setState(AppState.GENERATING_VIDEO);
      for (let i = 0; i < updatedScenes.length; i++) {
        setLoadingMsg(`Generating video for Scene ${i + 1}/${updatedScenes.length}: "${updatedScenes[i].label}"...`);
        try {
          updatedScenes[i].videoUrl = await gemini.generateVideo(updatedScenes[i].visualPrompt);
        } catch (e) {
          console.error("Video gen failed for scene", i, e);
          updatedScenes[i].videoUrl = `https://picsum.photos/1280/720?random=${i}`;
        }
      }

      setState(AppState.GENERATING_AUDIO);
      for (let i = 0; i < updatedScenes.length; i++) {
        setLoadingMsg(`Synthesizing AI narration for Scene ${i + 1}/${updatedScenes.length}...`);
        try {
          updatedScenes[i].audioBlob = await gemini.generateSpeech(updatedScenes[i].narration);
        } catch (e) {
          console.error("Audio gen failed for scene", i, e);
        }
      }

      setData({ ...plan, scenes: updatedScenes });
      setState(AppState.PLAYING);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
      setState(AppState.ERROR);
    }
  };

  const handleDiscoverAPIs = async () => {
    try {
      setError(null);
      setState(AppState.PLANNING);
      setLoadingMsg('Searching the web for current free AI APIs...');
      
      const result = await gemini.searchFreeTierAPIs();
      setApis(result.apis);
      setSources(result.sources);
      setState(AppState.DISCOVERING);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Could not fetch API list.');
      setState(AppState.ERROR);
    }
  };

  const toggleApiExhausted = (id: string) => {
    setApis(prev => prev.map(api => 
      api.id === id ? { ...api, isExhausted: !api.isExhausted } : api
    ));
  };

  const reset = () => {
    setState(AppState.IDLE);
    setData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="py-6 px-8 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-900/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-black text-2xl shadow-lg shadow-blue-500/20">P</div>
          <h1 className="text-2xl font-black tracking-tighter">PRESENTOR <span className="text-blue-500">AI</span></h1>
        </div>
        <div className="hidden md:flex gap-6 text-sm font-medium text-slate-400">
          <button onClick={handleDiscoverAPIs} className="hover:text-blue-400 transition-colors">Discover Free APIs</button>
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="hover:text-white transition-colors">Billing Info</a>
        </div>
      </header>

      <main className="container mx-auto px-4 mt-8">
        {state === AppState.IDLE && (
          <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-5xl md:text-7xl font-black mb-6 bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent leading-tight">
              Turn Data into<br />Cinematic Stories.
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12">
              Our advanced AI analyzes your text and media, labels your data, and generates a fully narrated presentation.
            </p>
            <div className="flex flex-col items-center gap-4">
              <InputForm onSubmit={handleStartProcess} isLoading={false} />
              <button 
                onClick={handleDiscoverAPIs}
                className="mt-8 text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-2 group transition-all"
              >
                <span>Don't have an API yet? Browse free AI tiers</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {(state === AppState.PLANNING || state === AppState.GENERATING_VIDEO || state === AppState.GENERATING_AUDIO) && (
          <div className="max-w-xl mx-auto mt-20 text-center space-y-8">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-white">
                {state === AppState.PLANNING ? 'Analyzing & Labeling' : 'Crafting Visuals'}
              </h3>
              <p className="text-slate-400 animate-pulse text-lg">{loadingMsg}</p>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
               <div className="h-full bg-blue-500 transition-all duration-500" style={{ 
                 width: state === AppState.PLANNING ? '15%' : (state === AppState.GENERATING_VIDEO ? '60%' : '85%') 
               }}></div>
            </div>
          </div>
        )}

        {state === AppState.DISCOVERING && (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <ResourceList 
              apis={apis} 
              sources={sources} 
              onToggleExhausted={toggleApiExhausted} 
              onBack={reset} 
            />
          </div>
        )}

        {state === AppState.ERROR && (
          <div className="max-w-lg mx-auto mt-20 p-8 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
            <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 className="text-xl font-bold mb-2">Something went wrong</h3>
            <p className="text-slate-400 mb-6">{error}</p>
            <button 
              onClick={reset}
              className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {state === AppState.PLAYING && data && (
          <div className="animate-in zoom-in-95 duration-500">
             <Player data={data} onReset={reset} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
