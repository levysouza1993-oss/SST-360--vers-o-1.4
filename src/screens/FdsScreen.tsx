import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, ShieldAlert, Heart, Info, X, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import ConfirmModal from '../components/ConfirmModal';

export default function FdsScreen() {
  const navigate = useNavigate();
  const { queryLocal } = useSync();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  
  // Modal State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async () => {
    if (false) {
      const localResults = queryLocal<any>('FDS', (p) => 
        search ? (p.nome?.toLowerCase() || '').includes(search.toLowerCase()) : true
      );
      setResults(localResults);
      return;
    }

    setLoading(true);
    try {
      const query = search ? `?nome=${search}` : '';
      const response = await apiFetch(`/api/fds/pesquisa${query}`);
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Error searching FDS:', error);
      const localResults = queryLocal<any>('FDS', (p) => 
        search ? (p.nome?.toLowerCase() || '').includes(search.toLowerCase()) : true
      );
      setResults(localResults);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setItemToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      const res = await apiFetch(`/api/fds/${itemToDelete}`, { method: 'DELETE' });
      if (res.ok) {
        setResults(prev => prev.filter(p => p.id !== itemToDelete));
      }
    } catch (error) {
      console.error('Error deleting FDS:', error);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-light-bg dark:bg-dark-bg min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/')}
          className="p-3 rounded-2xl bg-white dark:bg-dark-card shadow-sm border border-gray-100 dark:border-white/5"
        >
          <ArrowLeft className="w-6 h-6 text-sst-blue dark:text-white" />
        </button>
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Consulta FDS</h1>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Pesquisar produto químico..."
          className="w-full pl-12 pr-32 py-5 rounded-3xl border-2 border-gray-100 dark:border-white/10 bg-white dark:bg-dark-card text-gray-800 dark:text-white shadow-xl focus:border-sst-blue transition-all font-bold"
        />
        <button 
          onClick={handleSearch}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-sst-blue text-white px-6 py-2 rounded-2xl font-black hover:bg-sst-blue/90 transition-colors"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buscar'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {results.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <button
              onClick={() => setSelectedProduct(product)}
              className="w-full bg-white dark:bg-dark-card p-6 rounded-[2.5rem] border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-md transition-all text-left group"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-black text-sst-blue dark:text-white group-hover:text-sst-cyan transition-colors uppercase tracking-tight pr-8">{product.nome}</h3>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-2xl">
                  <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold line-clamp-2 uppercase tracking-widest">{product.perigos}</p>
            </button>
            <button 
              onClick={(e) => confirmDelete(e, product.id)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-500 hover:text-white transition-all z-10"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>

      {results.length === 0 && !loading && search && (
        <div className="text-center py-12">
          <p className="text-gray-400 font-medium">Nenhum produto encontrado.</p>
        </div>
      )}

      {/* Emergency Card Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-dark-card w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl relative border border-white/10"
            >
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-6 right-6 p-3 rounded-2xl bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-white hover:bg-gray-200 transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="bg-red-600 p-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                <div className="flex items-center gap-3 mb-2 relative z-10">
                  <ShieldAlert className="w-8 h-8" />
                  <span className="font-black uppercase tracking-[0.3em] text-[10px]">Card de Emergência</span>
                </div>
                <h2 className="text-4xl font-black relative z-10 tracking-tighter">{selectedProduct.nome}</h2>
              </div>

              <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto">
                <section>
                  <div className="flex items-center gap-3 mb-4 text-red-600 dark:text-red-400">
                    <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-xl">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <h4 className="font-black uppercase text-[10px] tracking-[0.2em]">Perigos GHS</h4>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-bold leading-relaxed text-sm uppercase tracking-wide">{selectedProduct.perigos}</p>
                </section>

                <section>
                  <div className="flex items-center gap-3 mb-4 text-sst-blue dark:text-sst-cyan">
                    <div className="p-2 bg-sst-blue/5 dark:bg-sst-cyan/10 rounded-xl">
                      <Info className="w-5 h-5" />
                    </div>
                    <h4 className="font-black uppercase text-[10px] tracking-[0.2em]">EPIs Recomendados</h4>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-bold leading-relaxed text-sm uppercase tracking-wide">{selectedProduct.epi_obrigatorio}</p>
                </section>

                <section>
                  <div className="flex items-center gap-3 mb-4 text-sst-green">
                    <div className="p-2 bg-sst-green/5 rounded-xl">
                      <Heart className="w-5 h-5" />
                    </div>
                    <h4 className="font-black uppercase text-[10px] tracking-[0.2em]">Primeiros Socorros</h4>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-bold leading-relaxed text-sm uppercase tracking-wide">{selectedProduct.primeiros_socorros}</p>
                </section>
              </div>

              <div className="p-10 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5">
                <button 
                  onClick={() => setSelectedProduct(null)}
                  className="w-full bg-sst-blue dark:bg-dark-accent text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-xs"
                >
                  Fechar Consulta
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Excluir Produto"
        message="Deseja realmente excluir este produto químico da base de dados?"
      />
    </div>
  );
}
