import React, { useRef, useState, useEffect, useCallback } from 'react';
import Button from './Button';
import { Camera as CameraIcon, Upload, RefreshCw } from 'lucide-react';

interface CameraProps {
  onCapture: (imageData: string) => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } }, 
        audio: false 
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError('');
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please allow permissions or try uploading a file.");
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Flip horizontally if using front camera for mirror effect
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto animate-fade-in">
      <div className="relative w-full aspect-[3/4] md:aspect-[4/3] bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
        {!error ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className={`w-full h-full object-cover transform ${facingMode === 'user' ? '-scale-x-100' : ''}`}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 p-6 text-center">
            {error}
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Camera Controls Overlay */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-6 z-10">
          
          <label className="cursor-pointer p-4 rounded-full bg-slate-800/80 backdrop-blur-sm text-white hover:bg-slate-700 transition-colors">
            <Upload size={24} />
            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          </label>

          <button 
            onClick={handleCapture}
            className="w-20 h-20 rounded-full bg-white border-4 border-slate-300 flex items-center justify-center shadow-lg transform active:scale-95 transition-all"
            aria-label="Capture photo"
          >
            <div className="w-16 h-16 rounded-full bg-indigo-600"></div>
          </button>

          <button 
            onClick={toggleCamera}
            className="p-4 rounded-full bg-slate-800/80 backdrop-blur-sm text-white hover:bg-slate-700 transition-colors"
          >
            <RefreshCw size={24} />
          </button>
        </div>
      </div>
      <p className="mt-4 text-slate-400 text-sm">Align yourself in the frame for best results</p>
    </div>
  );
};

export default Camera;