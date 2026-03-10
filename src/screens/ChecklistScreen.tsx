import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, AlertCircle, Save, Loader2, History, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import { cn } from '../lib/utils';
import ConfirmModal from '../components/ConfirmModal';

const PERGUNTAS = [
  { id: '1', texto: 'O extintor está desobstruído e sinalizado?' },
  { id: '2', texto: 'O manômetro indica pressão na faixa verde?' },
  { id: '3', texto: 'O lacre e o pino de segurança estão intactos?' },
  { id: '4', texto: 'A mangueira e o bico estão em boas condições?' },
];

export default function ChecklistScreen() {
  const navigate = useNavigate();
  const { addToQueue, queryLocal, pendingCount } = useSync();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [respostas, setRespostas] = useState<Record<string, { resposta: string, observacao: string }>>({});

  // Modal State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, [pendingCount]);

  const fetchHistory = async () => {
    try {
      let serverData = [];
      if (true) {
        const res = await apiFetch('/api/inspecoes');
        serverData = await res.json();
      }
      const localData = queryLocal<any>('CHECKLIST');
      const combined = [...localData, ...serverData];
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
      setHistory(unique);
    } catch (e) {
      console.error(e);
    }
  };

  const handleResponder = (id: string, valor: string) => {
    setRespostas(prev => ({
      ...prev,
      [id]: { ...prev[id], resposta: valor, observacao: prev[id]?.observacao || '' }
    }));
  };

  const handleObservacao = (id: string, texto: string) => {
    setRespostas(prev => ({
      ...prev,
      [id]: { ...prev[id], observacao: texto }
    }));
  };

  const handleSave = async () => {
    const respondidas = Object.keys(respostas).length;
    if (respondidas < PERGUNTAS.length) {
      alert('Responda todas as perguntas antes de finalizar.');
      return;
    }

    const faltaObs = Object.entries(respostas).some(([_, r]: [string, any]) => r.resposta === 'Não Conforme' && !r.observacao.trim());
    if (faltaObs) {
      alert('Itens "Não Conforme" exigem uma observação obrigatória.');
      return;
    }

    const payload = {
      id: crypto.randomUUID(),
      equipamento: 'Extintor PQS 6kg',
      inspetor: 'João Silva',
      data: new Date().toISOString(),
      itens: Object.entries(respostas).map(([id, r]: [string, any]) => ({
        id: crypto.randomUUID(),
        pergunta: PERGUNTAS.find(p => p.id === id)?.texto,
        resposta: r.resposta,
        observacao: r.observacao
      }))
    };

    if (true) {
      setLoading(true);
      try {
        const response = await apiFetch('/api/inspecoes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('Checklist Finalizado!');
          setRespostas({});
          fetchHistory();
        }
      } catch (error) {
        addToQueue({ type: 'CHECKLIST', data: payload, endpoint: '/api/inspecoes' });
        alert('Erro de conexão. Salvo na fila offline.');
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
      const res = await apiFetch(`/api/inspecoes/${itemToDelete}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory(prev => prev.filter(item => item.id !== itemToDelete));
      }
    } catch (error) {
      console.error('Error deleting inspection:', error);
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
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Checklist Extintores</h1>
      </div>

      <div className="space-y-6 mb-12">
        {PERGUNTAS.map((p, index) => (
          <motion.div 
            key={p.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-dark-card p-8 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-white/5"
          >
            <p className="text-lg font-black text-sst-blue dark:text-gray-200 mb-6 uppercase tracking-tight">{p.texto}</p>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { label: 'Conforme', color: 'bg-sst-green', icon: Check },
                { label: 'Não Conforme', color: 'bg-red-500', icon: X },
                { label: 'N/A', color: 'bg-gray-400', icon: AlertCircle },
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => handleResponder(p.id, opt.label)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-3xl border-4 transition-all active:scale-95",
                    respostas[p.id]?.resposta === opt.label 
                      ? `${opt.color} text-white border-white/20 shadow-xl scale-105`
                      : "border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-zinc-800 text-gray-400"
                  )}
                >
                  <opt.icon className="w-8 h-8" />
                  <span className="text-[10px] font-black uppercase tracking-tighter">{opt.label}</span>
                </button>
              ))}
            </div>

            {respostas[p.id]?.resposta === 'Não Conforme' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <textarea 
                  value={respostas[p.id]?.observacao}
                  onChange={(e) => handleObservacao(p.id, e.target.value)}
                  placeholder="Descreva a irregularidade encontrada..."
                  className="w-full mt-4 px-6 py-4 rounded-2xl border-2 border-red-100 dark:border-red-900/30 bg-red-50/30 dark:bg-red-900/10 text-gray-800 dark:text-white text-sm font-bold"
                />
              </motion.div>
            )}
          </motion.div>
        ))}

        <button 
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-sst-blue hover:bg-sst-blue/90 text-white font-black py-6 rounded-[2rem] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 mt-8 uppercase tracking-widest text-sm"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
          {loading ? 'Finalizando...' : 'Finalizar Checklist'}
        </button>
      </div>

      {/* History Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <History className="w-5 h-5 text-sst-blue dark:text-sst-cyan" />
          <h2 className="text-lg font-black text-sst-blue dark:text-white uppercase tracking-tighter">Histórico de Inspeções</h2>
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
                  <h3 className="font-black text-sst-blue dark:text-white uppercase text-sm tracking-tight truncate">{item.equipamento}</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 truncate">
                    {item.inspetor} • {new Date(item.data).toLocaleDateString()}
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
              <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Nenhuma inspeção registrada ainda.</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Excluir Inspeção"
        message="Deseja realmente excluir este registro de inspeção? Esta ação não pode ser desfeita."
      />
    </div>
  );
}
