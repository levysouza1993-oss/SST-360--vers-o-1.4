import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Save, Loader2, Image as ImageIcon, X, History, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import ConfirmModal from '../components/ConfirmModal';

export default function NovaAprScreen() {
  const navigate = useNavigate();
  const { isOnline, addToQueue, queryLocal, pendingCount } = useSync();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    local: '',
    atividade: '',
    riscos: '',
    foto_url: ''
  });

  // Modal State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, [isOnline, pendingCount]);

  const fetchHistory = async () => {
    try {
      let serverData = [];
      if (true) {
        const res = await apiFetch('/api/apr');
        serverData = await res.json();
      }
      const localData = queryLocal<any>('APR');
      const combined = [...localData, ...serverData];
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
      setHistory(unique);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, foto_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!formData.local || !formData.atividade) {
      alert('Preencha os campos obrigatórios.');
      return;
    }

    const payload = {
      ...formData,
      id: crypto.randomUUID(),
      data: new Date().toISOString()
    };

    if (true) {
      setLoading(true);
      try {
        const response = await apiFetch('/api/apr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('APR Salva com Sucesso!');
          setFormData({ local: '', atividade: '', riscos: '', foto_url: '' });
          fetchHistory();
        }
      } catch (error) {
        console.error('Error saving APR:', error);
        addToQueue({ type: 'APR', data: payload, endpoint: '/api/apr' });
        alert('Erro de conexão. APR salva na fila offline.');
      } finally {
        setLoading(false);
      }
    }
  };

  const confirmDelete = (id: string) => {
    setItemToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      const res = await apiFetch(`/api/apr/${itemToDelete}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory(prev => prev.filter(item => item.id !== itemToDelete));
      }
    } catch (error) {
      console.error('Error deleting APR:', error);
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
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Nova APR</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-xl border border-gray-100 dark:border-white/5 space-y-8 mb-12">
        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Local da Atividade</label>
          <input 
            type="text" 
            value={formData.local}
            onChange={(e) => setFormData(prev => ({ ...prev, local: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="Ex: Setor de Caldeiras"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Atividade</label>
          <input 
            type="text" 
            value={formData.atividade}
            onChange={(e) => setFormData(prev => ({ ...prev, atividade: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="Ex: Manutenção Preventiva"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Riscos Identificados</label>
          <textarea 
            value={formData.riscos}
            onChange={(e) => setFormData(prev => ({ ...prev, riscos: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all h-32"
            placeholder="Descreva os riscos encontrados..."
          />
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] px-2">Evidência Fotográfica</label>
          {formData.foto_url ? (
            <div className="relative rounded-[2.5rem] overflow-hidden border-4 border-sst-blue/10 dark:border-white/5 shadow-lg">
              <img src={formData.foto_url} alt="Evidência" className="w-full h-56 object-cover" />
              <button 
                onClick={() => setFormData(prev => ({ ...prev, foto_url: '' }))}
                className="absolute top-4 right-4 bg-red-500 text-white p-3 rounded-2xl shadow-xl hover:bg-red-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          ) : (
            <label className="w-full py-16 border-4 border-dashed border-gray-100 dark:border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 text-gray-400 hover:border-sst-blue hover:text-sst-blue transition-all bg-gray-50/50 dark:bg-dark-accent/50 cursor-pointer">
              <div className="p-5 bg-white dark:bg-dark-card rounded-3xl shadow-sm">
                <Camera className="w-10 h-10" />
              </div>
              <span className="font-black uppercase tracking-widest text-xs">Capturar Foto</span>
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                className="hidden" 
                onChange={handleCapture} 
              />
            </label>
          )}
        </div>

        <button 
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-sst-blue hover:bg-sst-blue/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-widest text-sm"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
          {loading ? 'Salvando...' : 'Salvar APR'}
        </button>
      </div>

      {/* History Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <History className="w-5 h-5 text-sst-blue dark:text-sst-cyan" />
          <h2 className="text-lg font-black text-sst-blue dark:text-white uppercase tracking-tighter">Histórico de APRs</h2>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {history.map((item) => (
              <motion.div 
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-dark-card p-6 rounded-[2rem] shadow-sm border border-gray-100 dark:border-white/5 flex items-center justify-between group"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-sst-blue dark:text-white uppercase text-sm tracking-tight truncate">{item.atividade}</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 truncate">
                    {item.local} • {new Date(item.data).toLocaleDateString()}
                  </p>
                </div>
                <button 
                  onClick={() => confirmDelete(item.id)}
                  className="p-3 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-500 hover:text-white transition-all ml-4"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {history.length === 0 && (
            <div className="text-center py-12 bg-white/50 dark:bg-dark-card/50 rounded-[2rem] border-2 border-dashed border-gray-100 dark:border-white/5">
              <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Nenhuma APR registrada ainda.</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Excluir APR"
        message="Deseja realmente excluir este registro de APR? Esta ação não pode ser desfeita."
      />
    </div>
  );
}
