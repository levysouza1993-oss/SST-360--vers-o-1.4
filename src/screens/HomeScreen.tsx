import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  CheckSquare, 
  PenTool, 
  AlertTriangle, 
  Search, 
  LayoutDashboard, 
  BarChart3, 
  PlusCircle,
  Sun,
  Moon,
  ShieldCheck,
  Users,
  Save,
  LogOut,
  Loader2,
  Camera,
  Download
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useSync } from '../contexts/SyncContext';

interface HomeScreenProps {
  toggleTheme: () => void;
  isDark: boolean;
}

export default function HomeScreen({ toggleTheme, isDark }: HomeScreenProps) {
  const navigate = useNavigate();
  const { pendingCount } = useSync();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  const modules = [
    { id: 'apr', name: 'Nova APR', icon: FileText, path: '/apr', color: 'bg-sst-green' },
    { id: 'checklist', name: 'Checklist', icon: CheckSquare, path: '/checklist', color: 'bg-sst-blue' },
    { id: 'camera', name: 'Registro Fotográfico', icon: Camera, path: '/camera', color: 'bg-purple-600' },
    { id: 'dds', name: 'Assinatura DDS', icon: PenTool, path: '/dds', color: 'bg-sst-red' },
    { id: 'pgr', name: 'PGR (Riscos)', icon: AlertTriangle, path: '/pgr', color: 'bg-orange-500' },
    { id: 'fds', name: 'Consulta FDS', icon: Search, path: '/fds', color: 'bg-indigo-500' },
    { id: 'fds_novo', name: 'Cadastrar FDS', icon: PlusCircle, path: '/fds/novo', color: 'bg-emerald-500' },
    { id: 'gerenciamento', name: 'Gerenciamento', icon: Users, path: '/gerenciamento', color: 'bg-rose-500' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-light-bg dark:bg-dark-bg">
      {/* Header based on image.png style - Centered */}
      <div className="px-6 pt-16 pb-12 flex flex-col items-center text-center relative">
        <button 
          onClick={toggleTheme}
          className="absolute right-6 top-12 p-4 rounded-2xl bg-white dark:bg-dark-card shadow-lg border border-gray-100 dark:border-white/5 text-sst-blue dark:text-white active:scale-90 transition-all z-10"
        >
          {isDark ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6" />}
        </button>

        <div className="flex flex-col items-center gap-6">
          <div className="w-40 h-40 flex items-center justify-center overflow-hidden">
            <img 
              src="/unnamed.jpg" 
              alt="Logo" 
              className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:bg-white dark:rounded-3xl dark:p-2" 
              referrerPolicy="no-referrer" 
            />
          </div>
          <div>
            <h1 className="text-5xl font-black text-sst-blue dark:text-white uppercase tracking-tighter leading-none">SST 360</h1>
            <p className="text-[10px] font-black text-sst-cyan dark:text-gray-400 uppercase tracking-[0.4em] mt-4">Segurança e Saúde Ocupacional</p>
          </div>
          {deferredPrompt && (
            <button 
              onClick={handleInstallClick}
              className="mt-4 flex items-center gap-2 px-6 py-3 bg-sst-blue text-white rounded-full font-black uppercase tracking-widest text-xs shadow-lg hover:bg-sst-blue/90 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              Instalar Aplicativo
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-6 flex-1">
        <div className="bg-sst-blue/5 dark:bg-dark-card p-6 rounded-[2.5rem] border border-sst-blue/10 dark:border-white/5 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-widest">Módulos Ativos</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {modules.slice(0, 4).map((module) => (
              <motion.button
                key={module.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(module.path)}
                className="flex items-center gap-4 p-4 bg-white dark:bg-dark-accent rounded-3xl shadow-sm border border-gray-50 dark:border-white/5 group"
              >
                <div className={cn("p-4 rounded-2xl text-white shadow-lg", module.color)}>
                  <module.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-tight">{module.name}</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Acessar Módulo</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-dark-card flex items-center justify-center text-gray-300 group-hover:text-sst-blue transition-colors">
                  <PlusCircle className="w-5 h-5" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Secondary Grid */}
        <div className="grid grid-cols-2 gap-4 mb-12">
          {modules.slice(4).map((module) => (
            <motion.button
              key={module.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(module.path)}
              className="p-6 bg-white dark:bg-dark-card rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-white/5 flex flex-col items-center gap-4"
            >
              <div className={cn("p-4 rounded-2xl text-white shadow-lg", module.color)}>
                <module.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black text-sst-blue dark:text-white uppercase tracking-widest text-center">{module.name}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Footer Branding */}
      <div className="px-6 py-8 text-center">
        <div className="flex items-center justify-center gap-2 opacity-20 mb-2">
          <ShieldCheck className="w-4 h-4 text-sst-blue dark:text-white" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">SST 360 System</span>
        </div>
        <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-4">Levy Souza app</p>
      </div>
    </div>
  );
}
