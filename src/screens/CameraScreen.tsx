import React, { useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera as CameraIcon, Save, Loader2, RefreshCw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';

export default function CameraScreen() {
  const navigate = useNavigate();
  const { addToQueue } = useSync();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraActive(true);
      setPhoto(null);
    } catch (err) {
      console.error("Erro ao acessar a câmera:", err);
      alert("Não foi possível acessar a câmera. Verifique as permissões.");
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setCameraActive(false);
    }
  }, [stream]);

  // Clean up on unmount
  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const retakePhoto = () => {
    setPhoto(null);
    startCamera();
  };

  const handleSave = async () => {
    if (!photo) {
      alert('Tire uma foto primeiro.');
      return;
    }

    const payload = {
      id: crypto.randomUUID(),
      descricao: descricao || 'Sem descrição',
      foto_base64: photo,
      data: new Date().toISOString()
    };

    if (true) {
      setLoading(true);
      try {
        const response = await apiFetch('/api/fotos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('Foto salva com sucesso!');
          navigate('/');
        }
      } catch (error) {
        addToQueue({ type: 'FOTO', data: payload, endpoint: '/api/fotos' });
        alert('Erro de conexão. Salvo na fila offline.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg min-h-screen flex flex-col">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/')}
          className="p-3 rounded-2xl bg-white dark:bg-dark-card shadow-sm border border-gray-100 dark:border-white/5"
        >
          <ArrowLeft className="w-6 h-6 text-sst-blue dark:text-white" />
        </button>
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Registro Fotográfico</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-6 rounded-[3rem] shadow-xl border border-gray-100 dark:border-white/5 flex-1 flex flex-col">
        {!cameraActive && !photo ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 border-4 border-dashed border-gray-100 dark:border-white/5 rounded-[2rem] bg-gray-50 dark:bg-dark-accent/30">
            <CameraIcon className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-sm font-bold text-gray-400 text-center mb-6">Capture imagens de inspeções, não conformidades ou evidências.</p>
            <button 
              onClick={startCamera}
              className="bg-sst-blue text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg hover:bg-sst-blue/90 transition-all active:scale-95 flex items-center gap-2"
            >
              <CameraIcon className="w-5 h-5" />
              Abrir Câmera
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col space-y-6">
            <div className="relative w-full aspect-[3/4] sm:aspect-video bg-black rounded-[2rem] overflow-hidden shadow-inner">
              {cameraActive && !photo && (
                <>
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover"
                  />
                  <button 
                    onClick={takePhoto}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center shadow-2xl active:scale-90 transition-transform"
                  >
                    <div className="w-12 h-12 bg-white rounded-full border-2 border-gray-200" />
                  </button>
                </>
              )}
              {photo && (
                <img 
                  src={photo} 
                  alt="Preview" 
                  className="w-full h-full object-cover"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {photo && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Descrição / Observação</label>
                  <textarea 
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all resize-none h-24"
                    placeholder="Descreva o que foi registrado..."
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={retakePhoto}
                    className="flex-1 bg-gray-100 dark:bg-dark-accent text-gray-600 dark:text-gray-300 font-black py-5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 uppercase tracking-widest text-xs"
                  >
                    <RefreshCw className="w-5 h-5" />
                    Tirar Outra
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="flex-1 bg-sst-green hover:bg-sst-green/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 uppercase tracking-widest text-xs"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    {loading ? 'Salvando...' : 'Salvar Foto'}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
