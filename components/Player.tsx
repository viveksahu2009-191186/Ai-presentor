
import React, { useEffect, useRef, useState } from 'react';
import { PresentationData, Scene } from '../types';
import { playPCM } from '../services/geminiService';

interface PlayerProps {
  data: PresentationData;
  onReset: () => void;
}

const Player: React.FC<PlayerProps> = ({ data, onReset }) => {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const currentScene = data.scenes[currentSceneIndex];

  useEffect(() => {
    // Initialize AudioContext on first play interaction
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  const startPresentation = () => {
    setIsPlaying(true);
    setCurrentSceneIndex(0);
    setIsFinished(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  };

  const handleVideoEnded = async () => {
    if (currentScene.audioBlob) {
      setIsNarrating(true);
      if (audioCtxRef.current) {
        try {
          await playPCM(currentScene.audioBlob, audioCtxRef.current);
        } catch (err) {
          console.error("Audio playback error", err);
        }
      }
      setIsNarrating(false);
    }

    // Move to next scene
    if (currentSceneIndex < data.scenes.length - 1) {
      setCurrentSceneIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
      setIsFinished(true);
    }
  };

  useEffect(() => {
    // When scene changes, auto-play next video if already playing
    if (isPlaying && videoRef.current) {
      videoRef.current.play();
    }
  }, [currentSceneIndex, isPlaying]);

  return (
    <div className="max-w-4xl mx-auto mt-8 p-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white truncate max-w-[70%]">{data.title}</h1>
        <button 
          onClick={onReset}
          className="text-sm bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg transition-colors"
        >
          New Project
        </button>
      </div>

      <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group border-4 border-slate-800">
        {!isPlaying && !isFinished && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
            <button 
              onClick={startPresentation}
              className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
            >
              <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
            <p className="mt-4 font-semibold">Start Presentation</p>
          </div>
        )}

        {isFinished && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
            <h3 className="text-3xl font-bold mb-4">Presentation Complete</h3>
            <button 
              onClick={startPresentation}
              className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-full font-bold shadow-lg transition-all"
            >
              Replay
            </button>
          </div>
        )}

        <video
          ref={videoRef}
          src={currentScene.videoUrl}
          className="w-full h-full object-cover"
          onEnded={handleVideoEnded}
          playsInline
        />

        {/* Dynamic Labels */}
        <div className="absolute top-0 left-0 w-full p-8 pointer-events-none">
          <div className={`transition-all duration-700 transform ${isPlaying ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
            <span className="bg-blue-600/90 text-white px-4 py-1 rounded-md text-sm font-bold tracking-wider uppercase mb-2 inline-block shadow-lg">
              {currentScene.label}
            </span>
            <div className="h-1 bg-blue-600/50 w-32 rounded-full overflow-hidden">
               <div className="h-full bg-white animate-[progress_linear_infinite]" style={{ width: '100%', animationDuration: `${currentScene.durationSeconds}s` }}></div>
            </div>
          </div>
        </div>

        {/* Narration Overlay */}
        {isNarrating && (
          <div className="absolute bottom-0 left-0 w-full p-8 z-10 bg-gradient-to-t from-black/90 to-transparent">
             <div className="flex items-center gap-4 animate-pulse">
                <div className="flex gap-1 items-end h-6">
                   <div className="w-1 bg-blue-400 animate-[wave_1s_ease-in-out_infinite] h-2"></div>
                   <div className="w-1 bg-blue-400 animate-[wave_1s_ease-in-out_infinite_0.2s] h-5"></div>
                   <div className="w-1 bg-blue-400 animate-[wave_1s_ease-in-out_infinite_0.4s] h-3"></div>
                   <div className="w-1 bg-blue-400 animate-[wave_1s_ease-in-out_infinite_0.6s] h-6"></div>
                </div>
                <p className="text-xl font-medium text-blue-100 leading-relaxed italic">
                  "{currentScene.narration}"
                </p>
             </div>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-4 gap-4">
        {data.scenes.map((scene, idx) => (
          <div 
            key={idx}
            className={`p-3 rounded-xl border-2 transition-all cursor-default
              ${idx === currentSceneIndex ? 'bg-blue-900/40 border-blue-500' : 'bg-slate-800 border-transparent opacity-60'}
            `}
          >
            <div className="text-[10px] text-blue-400 font-bold uppercase mb-1">Scene {idx + 1}</div>
            <div className="text-xs font-semibold truncate">{scene.label}</div>
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes wave {
          0%, 100% { height: 8px; }
          50% { height: 24px; }
        }
        @keyframes progress {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default Player;
