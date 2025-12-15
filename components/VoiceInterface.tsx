import React, { useState, useEffect, useRef } from 'react';
import { CommandStatus } from '../types';

interface VoiceInterfaceProps {
  status: CommandStatus;
  onTranscript: (text: string) => void;
}

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ status, onTranscript }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>(0);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'zh-CN'; // Defaulting to Chinese as per prompt context ("登录哪个账号")

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
        stopVisualizer();
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        stopVisualizer();
      };

      recognitionRef.current = recognition;
    }
  }, [onTranscript]);

  const startVisualizer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      
      draw();
    } catch (err) {
      console.error("Error accessing microphone for visualizer:", err);
    }
  };

  const stopVisualizer = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (sourceRef.current) sourceRef.current.disconnect();
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
  };

  const draw = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      animationFrameRef.current = requestAnimationFrame(renderFrame);
      analyserRef.current!.getByteFrequencyData(dataArray);

      ctx.fillStyle = '#0a0f1c'; // Match bg-cyber-900
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2;

        // Gradient color based on height
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#06b6d4'); // Cyan
        gradient.addColorStop(1, '#10b981'); // Emerald

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    renderFrame();
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      startVisualizer();
    }
  };

  const getStatusText = () => {
    switch (status) {
      case CommandStatus.LISTENING: return "LISTENING...";
      case CommandStatus.PROCESSING: return "ANALYZING INTENT (GEMINI 2.5)...";
      case CommandStatus.EXECUTING: return "SENDING TO MCP...";
      case CommandStatus.SUCCESS: return "READY";
      case CommandStatus.ERROR: return "ERROR - RETRY";
      default: return isListening ? "LISTENING..." : "VOICE ACTIVATION READY";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-8">
      {/* Visualizer Canvas */}
      <div className="relative w-full h-32 bg-cyber-800 rounded-lg overflow-hidden border border-cyber-700 shadow-inner">
        <canvas ref={canvasRef} width={600} height={128} className="w-full h-full" />
        
        {/* Center overlay line */}
        <div className="absolute top-1/2 left-0 w-full h-px bg-cyan-500/30"></div>
        
        {status === CommandStatus.PROCESSING && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
             <div className="flex space-x-2">
               <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce"></div>
               <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce delay-75"></div>
               <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce delay-150"></div>
             </div>
           </div>
        )}
      </div>

      {/* Main Activation Button */}
      <button
        onClick={toggleListening}
        disabled={status === CommandStatus.PROCESSING || status === CommandStatus.EXECUTING}
        className={`
          group relative w-24 h-24 rounded-full flex items-center justify-center
          transition-all duration-300 transform hover:scale-105 active:scale-95
          ${isListening 
            ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)]' 
            : 'bg-cyber-700 hover:bg-cyan-600 border-2 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
          }
        `}
      >
        <div className={`absolute inset-0 rounded-full border border-white/20 ${isListening ? 'animate-ping' : ''}`}></div>
        
        {isListening ? (
          <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
          </svg>
        ) : (
          <svg className="w-10 h-10 text-cyan-100 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>

      {/* Status Text */}
      <div className="text-center space-y-1">
        <p className="text-cyber-accent font-mono tracking-widest text-sm animate-pulse">
          {getStatusText()}
        </p>
        <p className="text-gray-500 text-xs font-mono">
          PUSH TO TALK / CLICK TO ABORT
        </p>
      </div>
    </div>
  );
};

export default VoiceInterface;