import React, { useRef, useEffect, useState } from 'react';
import Spinner from './Spinner';
import { toast } from 'react-hot-toast';

// Make sure jsQR is loaded via script tag in index.html
declare const jsQR: any;

interface QRCodeScannerModalProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

const QRCodeScannerModal: React.FC<QRCodeScannerModalProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationFrameId: number;

    const tick = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        if (canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
          if (imageData) {
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: "dontInvert",
            });

            if (code) {
              onScan(code.data);
              onClose();
              return; // Stop scanning once a code is found
            }
          }
        }
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", "true"); // Required for iOS
          videoRef.current.play();
          animationFrameId = requestAnimationFrame(tick);
        }
        setLoading(false);
      } catch (err) {
        console.error("Camera access error:", err);
        setError("Could not access camera. Please check permissions.");
        setLoading(false);
        toast.error("Camera access denied. Please enable it in your browser settings.");
      }
    };

    startCamera();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onScan, onClose]);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 p-4 rounded-2xl w-full max-w-md relative" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-white text-3xl">&times;</button>
        <h3 className="text-xl font-bold text-white mb-3 text-center">Scan Checkpoint QR Code</h3>
        <div className="relative w-full aspect-square bg-black rounded-lg overflow-hidden">
          {loading && <div className="absolute inset-0 flex items-center justify-center"><Spinner /></div>}
          {error && <div className="absolute inset-0 flex items-center justify-center text-red-400 p-4 text-center">{error}</div>}
          <video ref={videoRef} className={`w-full h-full object-cover ${loading || error ? 'hidden' : 'block'}`} />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute inset-0 border-8 border-white/20 rounded-lg" style={{
            clipPath: 'polygon(0% 0%, 0% 100%, 25% 100%, 25% 75%, 75% 75%, 75% 100%, 100% 100%, 100% 0%, 75% 0%, 75% 25%, 25% 25%, 25% 0%)'
          }}></div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeScannerModal;
