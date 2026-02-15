
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { PresentationData, Scene, SearchResult, FreeTierAPI } from "../types";

export class GeminiService {
  private ai: any;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  // Step 1: Analyze multimodal user input and plan the scenes
  async planPresentation(userInput: string, mediaParts: { data: string, mimeType: string }[]): Promise<PresentationData> {
    const contents = {
      parts: [
        { text: `Analyze the provided text and media files. Label each piece of media, identify the core themes, and transform everything into a structured presentation script with 3 to 4 distinct scenes. Each scene needs a thematic visual prompt for an AI video generator, a clear label based on the input analysis, and a narration script.
        
        User Text Input: "${userInput}"` },
        ...mediaParts.map(m => ({
          inlineData: {
            data: m.data,
            mimeType: m.mimeType
          }
        }))
      ]
    };

    const response = await this.ai.models.generateContent({
      model: "gemini-3-pro-preview", // Upgraded to Pro for complex multimodal reasoning
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING, description: "The AI-generated label for this segment based on input data" },
                  narration: { type: Type.STRING },
                  visualPrompt: { type: Type.STRING },
                  durationSeconds: { type: Type.NUMBER, description: "Desired video length in seconds (max 10)" }
                },
                required: ["label", "narration", "visualPrompt", "durationSeconds"]
              }
            }
          },
          required: ["title", "scenes"]
        }
      }
    });

    try {
      return JSON.parse(response.text.trim());
    } catch (e) {
      console.error("Failed to parse presentation plan", e);
      throw new Error("Could not generate presentation structure from the provided data.");
    }
  }

  async generateSpeech(text: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Narrate clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("Audio generation failed");
    return base64Audio;
  }

  async generateVideo(prompt: string): Promise<string> {
    const freshAi = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    let operation = await freshAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 8000));
      operation = await freshAi.operations.getVideosOperation({ operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed to return URI");
    
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
  }

  async searchFreeTierAPIs(): Promise<SearchResult> {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Find 8 currently available AI APIs that offer a significant free tier. Include their name, a short description, and their official website URL. Focus on tools for developers like text generation, image generation, or audio processing.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              url: { type: Type.STRING }
            },
            required: ["name", "description", "url"]
          }
        }
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title || "Source",
        uri: chunk.web.uri
      }));

    try {
      const apis: FreeTierAPI[] = JSON.parse(response.text.trim()).map((api: any, index: number) => ({
        ...api,
        id: `api-${index}`,
        isExhausted: false
      }));
      return { apis, sources };
    } catch (e) {
      console.error("Failed to parse API list", e);
      throw new Error("Could not find free tier APIs.");
    }
  }
}

export const gemini = new GeminiService();

export async function playPCM(base64: string, audioCtx: AudioContext): Promise<void> {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const dataInt16 = new Int16Array(bytes.buffer);
  const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.connect(audioCtx.destination);
  
  return new Promise((resolve) => {
    source.onended = () => resolve();
    source.start();
  });
}
