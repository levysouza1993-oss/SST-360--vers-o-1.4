import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, PlusCircle, Camera, X } from 'lucide-react';
import { motion } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';

export default function CadastroFDSScreen() {
  const navigate = useNavigate();
  const { addToQueue } = useSync();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    perigos: '',
    epi_obrigatorio: '',
    primeiros_socorros: '',
    foto_rotulo_url: ''
  });

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, foto_rotulo_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!formData.nome || !formData.perigos) {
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
        const response = await apiFetch('/api/fds/novo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('FDS Cadastrada com Sucesso!');
          navigate('/');
        } else {
          throw new Error('Server error');
        }
      } catch (error) {
        addToQueue({ type: 'FDS', data: payload, endpoint: '/api/fds/novo' });
        alert('Erro de conexão. Salvo na fila offline.');
        navigate('/');
      } finally {
        setLoading(false);
      }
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
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Cadastrar FDS</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-xl border border-gray-100 dark:border-white/5 space-y-8">
        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">Nome do Produto</label>
          <input 
            type="text" 
            value={formData.nome}
            onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="Ex: Thinner 101"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">Perigos (GHS)</label>
          <textarea 
            value={formData.perigos}
            onChange={(e) => setFormData(prev => ({ ...prev, perigos: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold h-32 focus:border-sst-blue transition-all"
            placeholder="Ex: Líquido inflamável, vapores tóxicos..."
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">EPIs Obrigatórios</label>
          <input 
            type="text" 
            value={formData.epi_obrigatorio}
            onChange={(e) => setFormData(prev => ({ ...prev, epi_obrigatorio: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="Ex: Luvas de Nitrila, Máscara VO"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">Primeiros Socorros</label>
          <textarea 
            value={formData.primeiros_socorros}
            onChange={(e) => setFormData(prev => ({ ...prev, primeiros_socorros: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold h-32 focus:border-sst-blue transition-all"
            placeholder="Instruções de emergência..."
          />
        </div>

        <div className="space-y-4">
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em]">Foto do Rótulo</label>
          {formData.foto_rotulo_url ? (
            <div className="relative rounded-[2rem] overflow-hidden border-4 border-sst-blue/10 dark:border-white/5 shadow-lg">
              <img src={formData.foto_rotulo_url} alt="Rótulo" className="w-full h-56 object-cover" />
              <button 
                onClick={() => setFormData(prev => ({ ...prev, foto_rotulo_url: '' }))}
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
              <span className="font-black uppercase tracking-widest text-xs">Capturar Rótulo</span>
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
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <PlusCircle className="w-6 h-6" />}
          {loading ? 'Cadastrando...' : 'Cadastrar Produto'}
        </button>
      </div>
    </div>
  );
}
