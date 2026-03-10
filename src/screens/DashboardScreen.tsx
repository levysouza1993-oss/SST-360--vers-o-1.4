import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Clock, ShieldCheck, Loader2, BarChart3, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#f43f5e'];

export default function DashboardScreen() {
  const navigate = useNavigate();
  const { isOnline, queryLocal, pendingCount } = useSync();
  const [data, setData] = useState<any>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'resumo' | 'graficos'>('resumo');

  useEffect(() => {
    fetchData();
  }, [isOnline, pendingCount]);

  const fetchData = async () => {
    try {
      const res = await apiFetch('/api/dashboard/summary');
      const serverData = await res.json();

      const resApr = await apiFetch('/api/apr');
      const aprsList = await resApr.json();
      const resPgr = await apiFetch('/api/pgr');
      const pgrList = await resPgr.json();
      const resInsp = await apiFetch('/api/inspecoes');
      const inspecoesList = await resInsp.json();

      setData({
        aprs_emitidas: serverData.aprs_emitidas,
        pgr_atrasados: serverData.pgr_atrasados,
        epis_vencendo: serverData.epis_vencendo
      });

      // Process data for charts
      const allAprs = [...aprsList];
      const allPgrs = [...pgrList];
      const allInsp = [...inspecoesList];

      // PGR by Risk Level
      const pgrByRisk = allPgrs.reduce((acc: any, curr: any) => {
        const risk = curr.nivel_risco || 'Não Definido';
        acc[risk] = (acc[risk] || 0) + 1;
        return acc;
      }, {});
      const pgrChartData = Object.keys(pgrByRisk).map(key => ({ name: `Nível ${key}`, value: pgrByRisk[key] }));

      // APRs by Date
      const aprsByDate = allAprs.reduce((acc: any, curr: any) => {
        const date = curr.data ? new Date(curr.data).toLocaleDateString('pt-BR') : 'Sem Data';
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {});
      const aprChartData = Object.keys(aprsByDate).map(key => ({ date: key, count: aprsByDate[key] }));

      // Inspections by Equipment
      const inspByEq = allInsp.reduce((acc: any, curr: any) => {
        const eq = curr.equipamento || 'Outro';
        acc[eq] = (acc[eq] || 0) + 1;
        return acc;
      }, {});
      const inspChartData = Object.keys(inspByEq).map(key => ({ name: key, value: inspByEq[key] }));

      setChartData({
        pgr: pgrChartData,
        apr: aprChartData,
        insp: inspChartData
      });

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-violet-600" />
      </div>
    );
  }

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
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Dashboard</h1>
        </div>

        <div className="flex bg-white/10 p-1 rounded-2xl backdrop-blur-md overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setActiveTab('resumo')}
            className={`flex-1 min-w-[120px] py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${activeTab === 'resumo' ? 'bg-white text-sst-blue shadow-lg' : 'text-white/60'}`}
          >
            <div className="flex items-center justify-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Resumo eSocial
            </div>
          </button>
          <button 
            onClick={() => setActiveTab('graficos')}
            className={`flex-1 min-w-[120px] py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${activeTab === 'graficos' ? 'bg-white text-sst-blue shadow-lg' : 'text-white/60'}`}
          >
            <div className="flex items-center justify-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Gráficos
            </div>
          </button>
        </div>
      </div>

      <div className="p-6 flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'resumo' ? (
            <motion.div 
              key="resumo"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="bg-white dark:bg-dark-card p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-white/5"
                >
                  <div className="p-4 bg-sst-blue rounded-3xl w-fit mb-4 text-white shadow-lg">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">APRs Emitidas</p>
                  <p className="text-4xl font-black text-sst-blue dark:text-white tracking-tighter">{data?.aprs_emitidas || 0}</p>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="bg-white dark:bg-dark-card p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-white/5"
                >
                  <div className="p-4 bg-red-500 rounded-3xl w-fit mb-4 text-white shadow-lg">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Ações PGR Atrasadas</p>
                  <p className="text-4xl font-black text-sst-blue dark:text-white tracking-tighter">{data?.pgr_atrasados || 0}</p>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="bg-white dark:bg-dark-card p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-white/5"
                >
                  <div className="p-4 bg-sst-cyan rounded-3xl w-fit mb-4 text-white shadow-lg">
                    <Clock className="w-8 h-8" />
                  </div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">EPIs Vencendo (30d)</p>
                  <p className="text-4xl font-black text-sst-blue dark:text-white tracking-tighter">{data?.epis_vencendo || 0}</p>
                </motion.div>
              </div>

              <div className="bg-sst-blue/5 dark:bg-sst-blue/10 p-10 rounded-[3rem] border-4 border-dashed border-sst-blue/20 dark:border-white/5">
                <h2 className="text-xl font-black text-sst-blue dark:text-sst-cyan uppercase tracking-widest mb-4">Status de Integração eSocial</h2>
                <div className="flex items-center gap-4 text-sst-blue dark:text-gray-300 font-black uppercase text-xs tracking-widest">
                  <div className="w-4 h-4 rounded-full bg-sst-green animate-pulse shadow-[0_0_15px_rgba(0,255,157,0.5)]" />
                  Sincronizado com sucesso
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="graficos"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* APRs por Data */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-white/5">
                  <h3 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-widest mb-6">APRs por Data</h3>
                  <div className="h-64">
                    {chartData?.apr?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData.apr}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                          <RechartsTooltip 
                            contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                          />
                          <Bar dataKey="count" fill="#00509d" radius={[4, 4, 0, 0]} name="Quantidade" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-gray-400 font-bold text-sm">Sem dados suficientes</div>
                    )}
                  </div>
                </div>

                {/* PGR por Nível de Risco */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-white/5">
                  <h3 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-widest mb-6">PGR por Nível de Risco</h3>
                  <div className="h-64">
                    {chartData?.pgr?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData.pgr}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {chartData.pgr.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                          <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-gray-400 font-bold text-sm">Sem dados suficientes</div>
                    )}
                  </div>
                </div>

                {/* Inspeções por Equipamento */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-white/5 md:col-span-2">
                  <h3 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-widest mb-6">Inspeções por Equipamento</h3>
                  <div className="h-64">
                    {chartData?.insp?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData.insp}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                          <RechartsTooltip 
                            contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                          />
                          <Bar dataKey="value" fill="#16a34a" radius={[4, 4, 0, 0]} name="Quantidade" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-gray-400 font-bold text-sm">Sem dados suficientes</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
