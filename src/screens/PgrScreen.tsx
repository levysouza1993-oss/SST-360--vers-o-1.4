import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Save, Loader2, History, Trash2, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import { cn } from '../lib/utils';
import ConfirmModal from '../components/ConfirmModal';

export default function PgrScreen() {
  const navigate = useNavigate();
  const { addToQueue, queryLocal, pendingCount } = useSync();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    setor: '',
    perigo: '',
    probabilidade: 1,
    severidade: 1
  });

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
        const res = await apiFetch('/api/pgr');
        serverData = await res.json();
      }
      const localData = queryLocal<any>('PGR');
      const combined = [...localData, ...serverData];
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
      setHistory(unique);
    } catch (e) {
      console.error(e);
    }
  };

  const nivelRisco = formData.probabilidade * formData.severidade;

  const getRiscoColor = (nivel: number) => {
    if (nivel <= 4) return 'bg-green-500';
    if (nivel <= 9) return 'bg-yellow-500';
    if (nivel <= 16) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getRiscoLabel = (nivel: number) => {
    if (nivel <= 4) return 'Baixo';
    if (nivel <= 9) return 'Moderado';
    if (nivel <= 16) return 'Alto';
    return 'Crítico';
  };

  const handleSave = async () => {
    if (!formData.setor || !formData.perigo) {
      alert('Preencha os campos obrigatórios.');
      return;
    }

    const payload = {
      ...formData,
      id: crypto.randomUUID(),
      nivel_risco: nivelRisco,
      status_acao: 'Pendente',
      data: new Date().toISOString()
    };

    if (true) {
      setLoading(true);
      try {
        const response = await apiFetch('/api/pgr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('Risco PGR Registrado!');
          setFormData({ setor: '', perigo: '', probabilidade: 1, severidade: 1 });
          fetchHistory();
        }
      } catch (error) {
        addToQueue({ type: 'PGR', data: payload, endpoint: '/api/pgr' });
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
      const res = await apiFetch(`/api/pgr/${itemToDelete}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory(prev => prev.filter(item => item.id !== itemToDelete));
      }
    } catch (error) {
      console.error('Error deleting PGR:', error);
    }
  };

  const chartData = useMemo(() => {
    const counts = {
      'Baixo': 0,
      'Moderado': 0,
      'Alto': 0,
      'Crítico': 0
    };

    history.forEach(item => {
      const label = getRiscoLabel(item.nivel_risco);
      if (counts[label as keyof typeof counts] !== undefined) {
        counts[label as keyof typeof counts]++;
      }
    });

    return [
      { name: 'Baixo', value: counts['Baixo'], color: '#22c55e' },
      { name: 'Moderado', value: counts['Moderado'], color: '#eab308' },
      { name: 'Alto', value: counts['Alto'], color: '#f97316' },
      { name: 'Crítico', value: counts['Crítico'], color: '#ef4444' }
    ];
  }, [history]);

  return (
    <div className="p-6 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/')}
          className="p-3 rounded-2xl bg-white dark:bg-dark-card shadow-sm border border-gray-100 dark:border-white/5"
        >
          <ArrowLeft className="w-6 h-6 text-sst-blue dark:text-white" />
        </button>
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Novo Risco PGR</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-xl border border-gray-100 dark:border-white/5 space-y-8 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Setor</label>
            <input 
              type="text" 
              value={formData.setor}
              onChange={(e) => setFormData(prev => ({ ...prev, setor: e.target.value }))}
              className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
              placeholder="Ex: Produção"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Perigo/Fator</label>
            <input 
              type="text" 
              value={formData.perigo}
              onChange={(e) => setFormData(prev => ({ ...prev, perigo: e.target.value }))}
              className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
              placeholder="Ex: Ruído Excessivo"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div className="space-y-4">
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] px-2">Probabilidade (1-5)</label>
            <div className="flex justify-between gap-2">
              {[1, 2, 3, 4, 5].map(v => (
                <button 
                  key={v}
                  onClick={() => setFormData(prev => ({ ...prev, probabilidade: v }))}
                  className={cn(
                    "w-12 h-12 rounded-2xl font-black transition-all",
                    formData.probabilidade === v 
                      ? "bg-sst-blue text-white scale-110 shadow-xl" 
                      : "bg-gray-50 dark:bg-dark-accent text-gray-400"
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] px-2">Severidade (1-5)</label>
            <div className="flex justify-between gap-2">
              {[1, 2, 3, 4, 5].map(v => (
                <button 
                  key={v}
                  onClick={() => setFormData(prev => ({ ...prev, severidade: v }))}
                  className={cn(
                    "w-12 h-12 rounded-2xl font-black transition-all",
                    formData.severidade === v 
                      ? "bg-sst-blue text-white scale-110 shadow-xl" 
                      : "bg-gray-50 dark:bg-dark-accent text-gray-400"
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center p-10 bg-gray-50 dark:bg-dark-accent/30 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-white/5 shadow-inner">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-6">Nível de Risco Calculado</p>
          <motion.div 
            key={nivelRisco}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn(
              "w-44 h-44 rounded-full flex flex-col items-center justify-center text-white shadow-2xl border-8 border-white/20",
              getRiscoColor(nivelRisco)
            )}
          >
            <span className="text-6xl font-black tracking-tighter">{nivelRisco}</span>
            <span className="text-[10px] font-black uppercase tracking-widest mt-1">{getRiscoLabel(nivelRisco)}</span>
          </motion.div>
        </div>

        <button 
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-sst-blue hover:bg-sst-blue/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-widest text-sm"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
          {loading ? 'Salvando...' : 'Registrar Risco'}
        </button>
      </div>

      {/* Chart Section */}
      {history.length > 0 && (
        <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-xl border border-gray-100 dark:border-white/5 mb-12">
          <div className="flex items-center gap-3 mb-6 px-2">
            <BarChart3 className="w-5 h-5 text-sst-blue dark:text-sst-cyan" />
            <h2 className="text-lg font-black text-sst-blue dark:text-white uppercase tracking-tighter">Distribuição de Riscos</h2>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'bold', fill: '#9ca3af' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'bold', fill: '#9ca3af' }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                  contentStyle={{ 
                    borderRadius: '1rem', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* History Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <History className="w-5 h-5 text-sst-blue dark:text-sst-cyan" />
          <h2 className="text-lg font-black text-sst-blue dark:text-white uppercase tracking-tighter">Histórico de Riscos</h2>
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
                  <div className="flex items-center gap-2 mb-1">
                    <div className={cn("w-3 h-3 rounded-full", getRiscoColor(item.nivel_risco))} />
                    <h3 className="font-black text-sst-blue dark:text-white uppercase text-sm tracking-tight truncate">{item.perigo}</h3>
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest truncate">
                    {item.setor} • Nível {item.nivel_risco} • {new Date(item.data).toLocaleDateString()}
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
              <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Nenhum risco registrado ainda.</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Excluir Risco"
        message="Deseja realmente excluir este registro de risco PGR? Esta ação não pode ser desfeita."
      />
    </div>
  );
}
