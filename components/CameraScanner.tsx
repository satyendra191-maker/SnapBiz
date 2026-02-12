
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X, RefreshCw, Camera, AlertCircle, Zap } from 'lucide-react';

interface CameraScannerProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const startCamera = useCallback(async () => {
    try {
      setIsInitializing(true);
      setError(null);
      
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      // Enforce back camera with high quality constraints
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { min: 1280, ideal: 1920, max: 4096 },
          height: { min: 720, ideal: 1080, max: 2160 }
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setIsInitializing(false);
    } catch (err: any) {
      console.error('Camera fail:', err);
      setError('Unable to link to back camera. Ensure camera permissions are active and no other app is capturing video.');
      setIsInitializing(false);
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Calculate aspect ratio correctly
      const width = video.videoWidth;
      const height = video.videoHeight;
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(video, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 1.0);
        onCapture(dataUrl);
      }
    }
  };

  if (error) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center p-12 text-center z-[500]">
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-inner">
          <AlertCircle size={48} />
        </div>
        <h2 className="text-3xl font-black mb-4 tracking-tight">Camera Error</h2>
        <p className="mb-12 text-gray-500 font-bold leading-relaxed">{error}</p>
        <button onClick={onCancel} className="w-full py-6 bg-gray-900 text-white rounded-3xl font-black shadow-2xl active:scale-95 transition-all">
          GO BACK
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-[500] flex flex-col">
      <div className="relative flex-1 bg-neutral-950 overflow-hidden">
        {isInitializing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white/10">
            <div className="w-56 h-56 border border-white/10 rounded-full flex items-center justify-center animate-[pulse_2s_infinite]">
               <Camera size={80} strokeWidth={1} />
            </div>
            <p className="mt-10 text-[10px] font-black uppercase tracking-[0.6em]">Awaiting Lens Access</p>
          </div>
        )}
        
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-700 ${isInitializing ? 'opacity-0' : 'opacity-100'}`}
        />
        
        {!isInitializing && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
            {/* Viewfinder UI */}
            <div className="w-[88%] aspect-[1.58/1] border-2 border-white/30 rounded-[2.5rem] relative shadow-[0_0_0_3000px_rgba(0,0,0,0.7)]">
              {/* Corner Accents */}
              <div className="absolute -top-1 -left-1 w-14 h-14 border-t-4 border-l-4 border-blue-500 rounded-tl-[2.5rem]" />
              <div className="absolute -top-1 -right-1 w-14 h-14 border-t-4 border-r-4 border-blue-500 rounded-tr-[2.5rem]" />
              <div className="absolute -bottom-1 -left-1 w-14 h-14 border-b-4 border-l-4 border-blue-500 rounded-bl-[2.5rem]" />
              <div className="absolute -bottom-1 -right-1 w-14 h-14 border-b-4 border-r-4 border-blue-500 rounded-br-[2.5rem]" />
              
              {/* Scanning Glow Line */}
              <div className="absolute inset-0 overflow-hidden rounded-[2.5rem]">
                <div className="w-full h-1 bg-blue-400 shadow-[0_0_20px_#60a5fa] opacity-60 animate-[scan_3s_infinite_ease-in-out]" />
              </div>
            </div>
            
            <div className="mt-12 flex items-center gap-3 px-6 py-3 bg-blue-600/30 backdrop-blur-xl border border-white/20 rounded-full">
              <Zap size={14} className="text-blue-400 animate-pulse" />
              <p className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Center object for best AI result</p>
            </div>
          </div>
        )}
      </div>

      <div className="bg-black p-12 flex items-center justify-between">
        <button onClick={onCancel} className="p-4 text-white/40 hover:text-white transition-colors">
          <X size={32} />
        </button>
        
        <button 
          onClick={captureImage} 
          disabled={isInitializing}
          className="relative group disabled:opacity-20 active:scale-90 transition-transform"
        >
          <div className="absolute -inset-4 bg-blue-500/20 rounded-full blur-2xl opacity-0 group-active:opacity-100 transition-opacity" />
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center p-2 shadow-[0_0_50px_rgba(255,255,255,0.2)]">
            <div className="w-full h-full border-4 border-neutral-200 rounded-full" />
          </div>
        </button>

        <button onClick={startCamera} className="p-4 text-white/40 hover:text-white transition-colors">
          <RefreshCw size={28} />
        </button>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
      
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-50px); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(280px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
