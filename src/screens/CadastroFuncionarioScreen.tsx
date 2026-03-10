import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, UserPlus } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';

export default function CadastroFuncionarioScreen() {
  const navigate = useNavigate();
  const { addToQueue } = useSync();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    funcao: ''
  });

  const handleSave = async () => {
    if (!formData.nome || !formData.cpf || !formData.funcao) {
      alert('Preencha todos os campos.');
      return;
    }

    const payload = {
      ...formData,
      id: crypto.randomUUID()
    };

    if (true) {
      setLoading(true);
      try {
        const response = await apiFetch('/api/funcionarios', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          alert('Funcionário Cadastrado!');
          navigate('/gerenciamento');
        }
      } catch (error) {
        addToQueue({ type: 'FUNCIONARIO', data: payload, endpoint: '/api/funcionarios' });
        alert('Erro de conexão. Salvo na fila offline.');
        navigate('/gerenciamento');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg min-h-screen">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/gerenciamento')}
          className="p-3 rounded-2xl bg-white dark:bg-dark-card shadow-sm border border-gray-100 dark:border-white/5"
        >
          <ArrowLeft className="w-6 h-6 text-sst-blue dark:text-white" />
        </button>
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Novo Funcionário</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-xl border border-gray-100 dark:border-white/5 space-y-8">
        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">Nome Completo</label>
          <input 
            type="text" 
            value={formData.nome}
            onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="Ex: João da Silva"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">CPF</label>
          <input 
            type="text" 
            value={formData.cpf}
            onChange={(e) => setFormData(prev => ({ ...prev, cpf: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="000.000.000-00"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3">Função / Cargo</label>
          <input 
            type="text" 
            value={formData.funcao}
            onChange={(e) => setFormData(prev => ({ ...prev, funcao: e.target.value }))}
            className="w-full px-6 py-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all"
            placeholder="Ex: Operador de Empilhadeira"
          />
        </div>

        <button 
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-sst-blue hover:bg-sst-blue/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-widest text-sm"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <UserPlus className="w-6 h-6" />}
          {loading ? 'Cadastrando...' : 'Cadastrar Funcionário'}
        </button>
      </div>
    </div>
  );
}
