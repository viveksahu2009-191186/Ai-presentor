
import React, { useState, useRef } from 'react';
import { InputMedia } from '../types';

interface InputFormProps {
  onSubmit: (text: string, media: InputMedia[]) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<InputMedia[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newFiles: InputMedia[] = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const base64 = await fileToBase64(file);
      newFiles.push({
        data: base64.split(',')[1], // Just the base64 part
        mimeType: file.type,
        fileName: file.name
      });
    }
    setFiles(prev => [...prev, ...newFiles]);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() || files.length > 0) {
      onSubmit(text, files);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 p-8 bg-slate-800 rounded-2xl shadow-2xl border border-slate-700">
      <h2 className="text-3xl font-bold mb-6 text-center text-blue-400">Create New Presentation</h2>
      <p className="text-slate-400 mb-8 text-center">
        Describe your topic or upload media. AI will label your data and build your video.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Context or Data
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Type your content here, or let the AI analyze your uploaded files..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Upload Photos or Videos (AI will label these)
          </label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-700/30 transition-all group"
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple 
              accept="image/*,video/*" 
              className="hidden" 
            />
            <div className="flex flex-col items-center">
              <svg className="w-10 h-10 text-slate-500 group-hover:text-blue-500 transition-colors mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-slate-400 text-sm">Click to upload images or videos</span>
              <span className="text-slate-600 text-xs mt-1">Supports PNG, JPG, MP4</span>
            </div>
          </div>
        </div>

        {files.length > 0 && (
          <div className="grid grid-cols-2 gap-4 mt-4">
            {files.map((file, idx) => (
              <div key={idx} className="relative bg-slate-900 p-2 rounded-lg border border-slate-700 flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-800 rounded flex items-center justify-center flex-shrink-0">
                  {file.mimeType.startsWith('image') ? (
                    <img src={`data:${file.mimeType};base64,${file.data}`} className="w-full h-full object-cover rounded" />
                  ) : (
                    <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs font-medium text-slate-300 truncate">{file.fileName}</p>
                </div>
                <button 
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-slate-500 hover:text-red-500 p-1"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
        
        <button
          type="submit"
          disabled={isLoading || (text.trim() === '' && files.length === 0)}
          className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2
            ${isLoading 
              ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg hover:shadow-blue-500/20 active:scale-[0.98]'
            }`}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              Processing...
            </>
          ) : (
            'Generate Multimodal Presentation'
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
