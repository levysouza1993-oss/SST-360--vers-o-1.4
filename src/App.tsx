import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { SyncProvider } from './contexts/SyncContext';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';
import HomeScreen from './screens/HomeScreen';
import NovaAprScreen from './screens/NovaAprScreen';
import ChecklistScreen from './screens/ChecklistScreen';
import AssinaturaDdsScreen from './screens/AssinaturaDdsScreen';
import PgrScreen from './screens/PgrScreen';
import FdsScreen from './screens/FdsScreen';
import CadastroFDSScreen from './screens/CadastroFDSScreen';
import DashboardScreen from './screens/DashboardScreen';
import RelatorioGeralScreen from './screens/RelatorioGeralScreen';
import GerenciamentoScreen from './screens/GerenciamentoScreen';
import CadastroFuncionarioScreen from './screens/CadastroFuncionarioScreen';
import CameraScreen from './screens/CameraScreen';
import { Home, Users, LayoutDashboard, FileText, LogIn } from 'lucide-react';

function AppContent() {
  const { user, login, isAuthReady } = useFirebase();
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.className = 'theme-dark bg-dark-bg text-white';
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.className = 'theme-light bg-light-bg text-gray-900';
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  if (!isAuthReady) {
    return <div className="min-h-screen flex items-center justify-center bg-light-bg dark:bg-dark-bg text-sst-blue dark:text-white">Carregando...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-light-bg dark:bg-dark-bg p-6">
        <div className="w-40 h-40 mb-8">
          <img src="/unnamed.jpg" alt="Logo" className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal dark:bg-white dark:rounded-3xl dark:p-2" />
        </div>
        <h1 className="text-3xl font-black text-sst-blue dark:text-white uppercase tracking-tighter mb-2">SST 360</h1>
        <p className="text-sm font-bold text-gray-500 mb-8 uppercase tracking-widest text-center">Faça login para acessar o sistema</p>
        <button 
          onClick={login}
          className="flex items-center gap-3 px-8 py-4 bg-sst-blue text-white rounded-full font-black uppercase tracking-widest hover:bg-sst-blue/90 transition-all active:scale-95 shadow-xl"
        >
          <LogIn className="w-5 h-5" />
          Entrar com Google
        </button>
      </div>
    );
  }

  return (
    <SyncProvider>
      <Router>
        <div className="min-h-screen transition-colors duration-500 pb-24">
          <Routes>
            <Route path="/" element={<HomeScreen toggleTheme={toggleTheme} isDark={isDark} />} />
            <Route path="/apr" element={<NovaAprScreen />} />
            <Route path="/checklist" element={<ChecklistScreen />} />
            <Route path="/camera" element={<CameraScreen />} />
            <Route path="/dds" element={<AssinaturaDdsScreen />} />
            <Route path="/pgr" element={<PgrScreen />} />
            <Route path="/fds" element={<FdsScreen />} />
            <Route path="/fds/novo" element={<CadastroFDSScreen />} />
            <Route path="/funcionario/novo" element={<CadastroFuncionarioScreen />} />
            <Route path="/dashboard" element={<DashboardScreen />} />
            <Route path="/relatorio" element={<RelatorioGeralScreen />} />
            <Route path="/gerenciamento" element={<GerenciamentoScreen />} />
          </Routes>

          {/* Bottom Navigation Bar */}
          <nav className="fixed bottom-6 left-6 right-6 h-20 bg-white/80 dark:bg-dark-card/80 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-white/5 shadow-2xl flex items-center justify-around px-6 z-50">
            <NavLink to="/" className={({ isActive }) => `p-4 rounded-2xl transition-all ${isActive ? 'bg-sst-blue text-white shadow-lg scale-110' : 'text-gray-400 hover:text-sst-blue'}`}>
              <Home className="w-6 h-6" />
            </NavLink>
            <NavLink to="/gerenciamento" className={({ isActive }) => `p-4 rounded-2xl transition-all ${isActive ? 'bg-sst-blue text-white shadow-lg scale-110' : 'text-gray-400 hover:text-sst-blue'}`}>
              <Users className="w-6 h-6" />
            </NavLink>
            <NavLink to="/dashboard" className={({ isActive }) => `p-4 rounded-2xl transition-all ${isActive ? 'bg-sst-blue text-white shadow-lg scale-110' : 'text-gray-400 hover:text-sst-blue'}`}>
              <LayoutDashboard className="w-6 h-6" />
            </NavLink>
            <NavLink to="/relatorio" className={({ isActive }) => `p-4 rounded-2xl transition-all ${isActive ? 'bg-sst-blue text-white shadow-lg scale-110' : 'text-gray-400 hover:text-sst-blue'}`}>
              <FileText className="w-6 h-6" />
            </NavLink>
          </nav>
        </div>
      </Router>
    </SyncProvider>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <AppContent />
    </FirebaseProvider>
  );
}
