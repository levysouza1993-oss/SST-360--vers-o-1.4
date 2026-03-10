import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Users, FileText, Loader2, Search, ClipboardCheck, AlertTriangle, ShieldAlert, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import ConfirmModal from '../components/ConfirmModal';

type TabType = 'funcionarios' | 'fds' | 'apr' | 'pgr' | 'inspecoes' | 'fotos';

export default function GerenciamentoScreen() {
  const navigate = useNavigate();
  const { queryLocal, pendingCount } = useSync();
  const [tab, setTab] = useState<TabType>('funcionarios');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string, type: TabType } | null>(null);

  useEffect(() => {
    fetchData();
  }, [tab, pendingCount]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let serverData: any[] = [];
      let endpoint = '';
      let localType: any = '';

      switch (tab) {
        case 'funcionarios': endpoint = '/api/funcionarios'; localType = 'FUNCIONARIO'; break;
        case 'fds': endpoint = '/api/fds/pesquisa'; localType = 'FDS'; break;
        case 'apr': endpoint = '/api/apr'; localType = 'APR'; break;
        case 'pgr': endpoint = '/api/pgr'; localType = 'PGR'; break;
        case 'inspecoes': endpoint = '/api/inspecoes'; localType = 'CHECKLIST'; break;
        case 'fotos': endpoint = '/api/fotos'; localType = 'FOTO'; break;
      }
      
      if (true) {
        const res = await apiFetch(endpoint);
        serverData = await res.json();
      }

      const localData = queryLocal<any>(localType);
      
      // Merge and deduplicate by ID
      const combined = [...localData, ...serverData];
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
      
      setData(unique);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (id: string, type: TabType) => {
    setItemToDelete({ id, type });
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    const { id, type } = itemToDelete;
    
    try {
      let endpoint = '';
      switch (type) {
        case 'funcionarios': endpoint = `/api/funcionarios/${id}`; break;
        case 'fds': endpoint = `/api/fds/${id}`; break;
        case 'apr': endpoint = `/api/apr/${id}`; break;
        case 'pgr': endpoint = `/api/pgr/${id}`; break;
        case 'inspecoes': endpoint = `/api/inspecoes/${id}`; break;
        case 'fotos': endpoint = `/api/fotos/${id}`; break;
      }

      const res = await apiFetch(endpoint, { method: 'DELETE' });
      if (res.ok) {
        setData(prev => prev.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const filteredData = data.filter(item => {
    const s = search.toLowerCase();
    if (tab === 'funcionarios') return (item.nome?.toLowerCase() || '').includes(s) || (item.cpf || '').includes(s);
    if (tab === 'fds') return (item.nome?.toLowerCase() || '').includes(s);
    if (tab === 'apr') return (item.atividade?.toLowerCase() || '').includes(s) || (item.local?.toLowerCase() || '').includes(s);
    if (tab === 'pgr') return (item.perigo?.toLowerCase() || '').includes(s) || (item.setor?.toLowerCase() || '').includes(s);
    if (tab === 'inspecoes') return (item.equipamento?.toLowerCase() || '').includes(s) || (item.inspetor?.toLowerCase() || '').includes(s);
    if (tab === 'fotos') return (item.descricao?.toLowerCase() || '').includes(s);
    return true;
  });

  const tabs: { id: TabType, label: string, icon: any }[] = [
    { id: 'funcionarios', label: 'Funcionários', icon: Users },
    { id: 'fds', label: 'FDS', icon: ShieldAlert },
    { id: 'apr', label: 'APR', icon: FileText },
    { id: 'pgr', label: 'PGR', icon: AlertTriangle },
    { id: 'inspecoes', label: 'Inspeções', icon: ClipboardCheck },
    { id: 'fotos', label: 'Fotos', icon: Camera },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-light-bg dark:bg-dark-bg">
      <div className="p-6 bg-sst-blue dark:bg-dark-card rounded-b-[3rem] shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={() => navigate('/')}
            className="p-3 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Gerenciamento</h1>
        </div>

        <div className="flex bg-white/10 p-1 rounded-2xl backdrop-blur-md overflow-x-auto scrollbar-hide">
          {tabs.map(t => (
            <button 
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 min-w-[100px] py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${tab === t.id ? 'bg-white text-sst-blue shadow-lg' : 'text-white/60'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <t.icon className="w-3 h-3" />
                {t.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 flex-1">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Pesquisar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-100 dark:border-white/10 bg-white dark:bg-dark-card text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all shadow-sm"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-12 h-12 animate-spin text-sst-blue dark:text-dark-primary" />
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredData.map(item => (
                <motion.div 
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white dark:bg-dark-card p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5 flex items-center justify-between group"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-sst-blue dark:text-white uppercase text-sm tracking-tight truncate">
                      {tab === 'funcionarios' && item.nome}
                      {tab === 'fds' && item.nome}
                      {tab === 'apr' && item.atividade}
                      {tab === 'pgr' && item.perigo}
                      {tab === 'inspecoes' && item.equipamento}
                      {tab === 'fotos' && item.descricao}
                    </h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest truncate mt-1">
                      {tab === 'funcionarios' && `${item.funcao} • ${item.cpf}`}
                      {tab === 'fds' && item.perigos}
                      {tab === 'apr' && `${item.local} • ${new Date(item.data).toLocaleDateString()}`}
                      {tab === 'pgr' && `${item.setor} • Nível ${item.nivel_risco}`}
                      {tab === 'inspecoes' && `${item.inspetor} • ${new Date(item.data).toLocaleDateString()}`}
                      {tab === 'fotos' && new Date(item.data).toLocaleDateString()}
                    </p>
                  </div>
                  {tab === 'fotos' && item.foto_base64 && (
                    <img src={item.foto_base64} alt="Preview" className="w-12 h-12 object-cover rounded-xl ml-4" />
                  )}
                  <button 
                    onClick={() => confirmDelete(item.id, tab)}
                    className="p-3 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-500 hover:text-white transition-all ml-4"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredData.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 font-bold">Nenhum registro encontrado.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
        title="Confirmar Exclusão"
        message={`Deseja realmente excluir este registro de ${tab}? Esta ação não pode ser desfeita.`}
      />
    </div>
  );
}
