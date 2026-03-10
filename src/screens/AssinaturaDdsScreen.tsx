import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eraser, Check, Save, Loader2, UserPlus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';

export default function AssinaturaDdsScreen() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const { addToQueue, queryLocal } = useSync();
  const [loading, setLoading] = useState(false);
  const [funcionarios, setFuncionarios] = useState<any[]>([]);
  const [selectedFunc, setSelectedFunc] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFunc, setNewFunc] = useState({ nome: '', cpf: '', funcao: '' });

  useEffect(() => {
    fetchFuncionarios();
  }, []);

  const fetchFuncionarios = async () => {
    let serverFuncs = [];
    if (true) {
      try {
        const res = await apiFetch('/api/funcionarios');
        serverFuncs = await res.json();
      } catch (e) {
        console.error(e);
      }
    }
    const localFuncs = queryLocal<any>('FUNCIONARIO');
    const all = [...serverFuncs, ...localFuncs];
    // Deduplicate by ID if necessary, but here we just merge
    setFuncionarios(all);
    if (all.length > 0 && !selectedFunc) setSelectedFunc(all[0].id);
  };

  const handleAddFuncionario = async () => {
    if (!newFunc.nome || !newFunc.cpf) return;
    
    const payload = { ...newFunc, id: crypto.randomUUID() };
    
    if (true) {
      try {
        await apiFetch('/api/funcionarios', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (e) {
        addToQueue({ type: 'FUNCIONARIO', data: payload, endpoint: '/api/funcionarios' });
      }
    } else {
      addToQueue({ type: 'FUNCIONARIO', data: payload, endpoint: '/api/funcionarios' });
    }
    
    setFuncionarios(prev => [...prev, payload]);
    setSelectedFunc(payload.id);
    setShowAddModal(false);
    setNewFunc({ nome: '', cpf: '', funcao: '' });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const signatureBase64 = canvas.toDataURL();

    const payload = {
      id: crypto.randomUUID(),
      id_dds: 'dds-123',
      id_funcionario: selectedFunc,
      assinatura_base64: signatureBase64,
      data: new Date().toISOString()
    };

    if (true) {
      setLoading(true);
      try {
        const response = await apiFetch('/api/dds/assinar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('Assinatura Registrada!');
          navigate('/');
        }
      } catch (error) {
        addToQueue({ type: 'DDS', data: payload, endpoint: '/api/dds/assinar' });
        alert('Erro de conexão. Salvo na fila offline.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    } else {
      addToQueue({ type: 'DDS', data: payload, endpoint: '/api/dds/assinar' });
      alert('Salvo na fila offline.');
      navigate('/');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/')}
          className="p-3 rounded-2xl bg-white dark:bg-dark-card shadow-sm border border-gray-100 dark:border-white/5"
        >
          <ArrowLeft className="w-6 h-6 text-sst-blue dark:text-white" />
        </button>
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Assinatura DDS</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-white/5 space-y-8">
        <div>
          <div className="flex justify-between items-end mb-3 px-2">
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em]">Funcionário</label>
            <div className="flex gap-4">
              <button 
                onClick={() => navigate('/gerenciamento')}
                className="text-[10px] font-black text-gray-400 hover:text-sst-blue uppercase tracking-widest transition-colors"
              >
                Gerenciar
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1 text-[10px] font-black text-sst-cyan hover:text-sst-blue uppercase tracking-widest transition-colors"
              >
                <UserPlus className="w-3 h-3" />
                Novo
              </button>
            </div>
          </div>
          <select 
            value={selectedFunc}
            onChange={(e) => setSelectedFunc(e.target.value)}
            className="w-full px-6 py-5 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all shadow-sm"
          >
            {funcionarios.map(f => (
              <option key={f.id} value={f.id}>{f.nome} ({f.funcao})</option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] px-2">Assine no campo abaixo:</label>
          <div className="relative bg-white dark:bg-dark-accent rounded-[2.5rem] border-4 border-dashed border-gray-100 dark:border-white/5 overflow-hidden touch-none shadow-inner">
            <canvas 
              ref={canvasRef}
              width={600}
              height={300}
              onMouseDown={startDrawing}
              onMouseUp={stopDrawing}
              onMouseMove={draw}
              onTouchStart={startDrawing}
              onTouchEnd={stopDrawing}
              onTouchMove={draw}
              className="w-full h-[300px] cursor-crosshair dark:invert"
            />
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={clear}
              className="flex-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-black py-5 rounded-2xl flex items-center justify-center gap-2 border-2 border-red-100 dark:border-red-900/30 transition-all active:scale-95 uppercase tracking-widest text-xs"
            >
              <Eraser className="w-5 h-5" />
              Limpar
            </button>
            <button 
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-sst-blue hover:bg-sst-blue/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 uppercase tracking-widest text-xs"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
              {loading ? 'Processando...' : 'Confirmar'}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-dark-card w-full max-w-md rounded-[3rem] p-10 shadow-2xl relative border border-white/10"
            >
              <button onClick={() => setShowAddModal(false)} className="absolute top-8 right-8 p-3 bg-gray-100 dark:bg-white/10 rounded-2xl text-gray-400 dark:text-white">
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-2xl font-black text-sst-blue dark:text-white mb-8 uppercase tracking-tighter">Novo Funcionário</h2>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-widest px-2">Nome Completo</label>
                  <input 
                    placeholder="Ex: João Silva"
                    value={newFunc.nome}
                    onChange={e => setNewFunc(p => ({ ...p, nome: e.target.value }))}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-widest px-2">CPF</label>
                  <input 
                    placeholder="000.000.000-00"
                    value={newFunc.cpf}
                    onChange={e => setNewFunc(p => ({ ...p, cpf: e.target.value }))}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-widest px-2">Função</label>
                  <input 
                    placeholder="Ex: Operador"
                    value={newFunc.funcao}
                    onChange={e => setNewFunc(p => ({ ...p, funcao: e.target.value }))}
                    className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
                  />
                </div>
                <button 
                  onClick={handleAddFuncionario}
                  className="w-full bg-sst-cyan hover:bg-sst-cyan/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 uppercase tracking-widest text-xs mt-4"
                >
                  Cadastrar Agora
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
