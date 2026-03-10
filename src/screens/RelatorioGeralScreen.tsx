import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, FileDown, Loader2, BarChart3, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { apiFetch } from '../lib/api';
import { useSync } from '../contexts/SyncContext';
import html2canvas from 'html2canvas';

export default function RelatorioGeralScreen() {
  const navigate = useNavigate();
  const { queryLocal, pendingCount } = useSync();
  const [dataInicio, setDataInicio] = useState(new Date().toISOString().split('T')[0]);
  const [dataFim, setDataFim] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchReport();
  }, [pendingCount, dataInicio, dataFim]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let serverData: any = { aprs: 0, inspecoes: 0, ncs: 0, aprsList: [], inspecoesList: [], ncsList: [], pgrList: [], fotosList: [] };
      
      if (true) {
        const response = await apiFetch(`/api/relatorios/geral?dataInicio=${dataInicio}&dataFim=${dataFim}`);
        serverData = await response.json();
      }

      // Merge with local pending data
      const localAprs = queryLocal<any>('APR', (a) => {
        const d = a?.data?.split('T')[0];
        return d && d >= dataInicio && d <= dataFim;
      });
      const localInspecoes = queryLocal<any>('CHECKLIST', (i) => {
        const d = i?.data?.split('T')[0];
        return d && d >= dataInicio && d <= dataFim;
      });
      
      const localNcs = localInspecoes.flatMap(i => 
        (i.itens || []).filter((item: any) => item.resposta === 'Não Conforme')
          .map((item: any) => ({ ...item, data: i.data, equipamento: i.equipamento }))
      );

      const localPgr = queryLocal<any>('PGR');
      const localFotos = queryLocal<any>('FOTO').filter(f => {
        const d = f?.data?.split('T')[0];
        return d && d >= dataInicio && d <= dataFim;
      });

      const combinedData = {
        ...serverData,
        aprs: (serverData.aprs || 0) + localAprs.length,
        inspecoes: (serverData.inspecoes || 0) + localInspecoes.length,
        ncs: (serverData.ncs || 0) + localNcs.length,
        aprsList: [...localAprs, ...(serverData.aprsList || [])],
        inspecoesList: [...localInspecoes, ...(serverData.inspecoesList || [])],
        ncsList: [...localNcs, ...(serverData.ncsList || [])],
        pgrList: [...localPgr, ...(serverData.pgrList || [])],
        fotosList: [...localFotos, ...(serverData.fotosList || [])],
        periodo: `${dataInicio} a ${dataFim}`
      };

      setReportData(combinedData);
    } catch (error) {
      console.error('Error fetching report:', error);
      alert('Erro ao buscar dados do relatório.');
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = async () => {
    if (!reportData) return;

    try {
      const { jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // --- LOGO (Top Right) ---
      // Drawing a simple logo with shapes
      doc.setFillColor(22, 163, 74); // sst-green
      doc.circle(pageWidth - 25, 20, 10, 'F');
      doc.setFillColor(0, 80, 157); // sst-blue
      doc.circle(pageWidth - 20, 25, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('SST', pageWidth - 28, 21);
      doc.text('360', pageWidth - 23, 27);

      // --- HEADER ---
      doc.setTextColor(0, 80, 157); // sst-blue
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('RELATÓRIO DE GESTÃO SST', 20, 25);
      
      doc.setDrawColor(0, 80, 157);
      doc.setLineWidth(0.5);
      doc.line(20, 32, pageWidth - 20, 32);

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`PERÍODO: ${reportData.periodo}`, 20, 40);
      doc.text(`GERADO EM: ${new Date().toLocaleString('pt-BR')}`, 20, 45);

      // --- SUMMARY SECTION ---
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('1. RESUMO EXECUTIVO', 20, 60);

      autoTable(doc, {
        startY: 65,
        head: [['Indicador de Desempenho', 'Total no Período']],
        body: [
          ['Análises Preliminares de Risco (APR)', reportData.aprs],
          ['Inspeções de Segurança Realizadas', reportData.inspecoes],
          ['Não Conformidades (NC) Identificadas', reportData.ncs],
          ['Riscos Mapeados no PGR', reportData.pgrList.length],
        ],
        theme: 'grid',
        headStyles: { fillColor: [0, 80, 157], textColor: [255, 255, 255] },
        styles: { font: 'helvetica', fontSize: 10, cellPadding: 4 }
      });

      let currentY = (doc as any).lastAutoTable.finalY + 15;

      // --- CHARTS SECTION ---
      if (chartRef.current) {
        doc.setFontSize(14);
        doc.text('2. ANÁLISE GRÁFICA', 20, currentY);
        currentY += 10;

        const canvas = await html2canvas(chartRef.current, {
          scale: 2,
          backgroundColor: '#ffffff'
        });
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pageWidth - 40;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        if (currentY + imgHeight > pageHeight - 40) {
          doc.addPage();
          currentY = 20;
        }

        doc.addImage(imgData, 'PNG', 20, currentY, imgWidth, imgHeight);
        currentY += imgHeight + 15;
      }

      // --- DETAILED TABLES ---
      
      // APRs (Green Theme)
      if (reportData.aprsList.length > 0) {
        if (currentY > pageHeight - 60) { doc.addPage(); currentY = 20; }
        doc.setFontSize(14);
        doc.setTextColor(22, 163, 74); // Green
        doc.text('3. DETALHAMENTO DE APRs', 20, currentY);
        autoTable(doc, {
          startY: currentY + 5,
          head: [['Data', 'Local', 'Atividade Principal']],
          body: reportData.aprsList.map((a: any) => [
            new Date(a.data).toLocaleDateString('pt-BR'),
            a.local,
            a.atividade
          ]),
          theme: 'striped',
          headStyles: { fillColor: [22, 163, 74] },
          styles: { fontSize: 9 }
        });
        currentY = (doc as any).lastAutoTable.finalY + 15;
      }

      // Inspeções (Blue Theme)
      if (reportData.inspecoesList.length > 0) {
        if (currentY > pageHeight - 60) { doc.addPage(); currentY = 20; }
        doc.setFontSize(14);
        doc.setTextColor(0, 80, 157); // Blue
        doc.text('4. INSPEÇÕES DE EQUIPAMENTOS', 20, currentY);
        autoTable(doc, {
          startY: currentY + 5,
          head: [['Data', 'Equipamento', 'Inspetor Responsável']],
          body: reportData.inspecoesList.map((i: any) => [
            new Date(i.data).toLocaleDateString('pt-BR'),
            i.equipamento,
            i.inspetor
          ]),
          theme: 'striped',
          headStyles: { fillColor: [0, 80, 157] },
          styles: { fontSize: 9 }
        });
        currentY = (doc as any).lastAutoTable.finalY + 15;
      }

      // NCs (Red Theme)
      if (reportData.ncsList.length > 0) {
        if (currentY > pageHeight - 60) { doc.addPage(); currentY = 20; }
        doc.setFontSize(14);
        doc.setTextColor(230, 0, 18); // Red
        doc.text('5. NÃO CONFORMIDADES CRÍTICAS', 20, currentY);
        autoTable(doc, {
          startY: currentY + 5,
          head: [['Data', 'Equipamento', 'Item Reprovado', 'Observação']],
          body: reportData.ncsList.map((nc: any) => [
            new Date(nc.data).toLocaleDateString('pt-BR'),
            nc.equipamento,
            nc.pergunta,
            nc.observacao || 'Sem observações'
          ]),
          theme: 'striped',
          headStyles: { fillColor: [230, 0, 18] },
          styles: { fontSize: 8 }
        });
        currentY = (doc as any).lastAutoTable.finalY + 15;
      }

      // PGR (Orange Theme)
      if (reportData.pgrList.length > 0) {
        if (currentY > pageHeight - 60) { doc.addPage(); currentY = 20; }
        doc.setFontSize(14);
        doc.setTextColor(249, 115, 22); // Orange
        doc.text('6. MATRIZ DE RISCOS (PGR)', 20, currentY);
        autoTable(doc, {
          startY: currentY + 5,
          head: [['Setor', 'Perigo Identificado', 'Nível de Risco', 'Status']],
          body: reportData.pgrList.map((p: any) => [
            p.setor,
            p.perigo,
            p.nivel_risco,
            p.status_acao
          ]),
          theme: 'striped',
          headStyles: { fillColor: [249, 115, 22] },
          styles: { fontSize: 9 }
        });
        currentY = (doc as any).lastAutoTable.finalY + 15;
      }

      // Fotos (Purple Theme)
      const aprFotos = reportData.aprsList.filter((a: any) => a.foto_url).map((a: any) => ({
        data: a.data,
        descricao: `Foto da APR: ${a.atividade} - ${a.local}`,
        foto_base64: a.foto_url
      }));

      const allFotos = [...(reportData.fotosList || []), ...aprFotos].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

      if (allFotos.length > 0) {
        if (currentY > pageHeight - 60) { doc.addPage(); currentY = 20; }
        doc.setFontSize(14);
        doc.setTextColor(147, 51, 234); // Purple
        doc.text('7. REGISTRO FOTOGRÁFICO', 20, currentY);
        currentY += 10;

        for (const foto of allFotos) {
          if (currentY > pageHeight - 80) { doc.addPage(); currentY = 20; }
          
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          doc.text(`Data: ${new Date(foto.data).toLocaleDateString('pt-BR')}`, 20, currentY);
          doc.text(`Descrição: ${foto.descricao}`, 20, currentY + 5);
          
          if (foto.foto_base64) {
            try {
              // Calculate aspect ratio to fit within width of 100
              const imgWidth = 100;
              const imgHeight = 75; // Assuming 4:3 aspect ratio for simplicity, adjust if needed
              doc.addImage(foto.foto_base64, 'JPEG', 20, currentY + 10, imgWidth, imgHeight);
              currentY += imgHeight + 20;
            } catch (e) {
              console.error('Error adding image to PDF', e);
              currentY += 15;
            }
          } else {
            currentY += 15;
          }
        }
      }

      // --- FOOTER & SIGNATURE ---
      const addFooter = (d: any) => {
        const totalPages = d.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
          d.setPage(i);
          d.setTextColor(150, 150, 150);
          d.setFontSize(8);
          d.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
          
          if (i === totalPages) {
            // Signature on last page
            d.setDrawColor(0, 0, 0);
            d.line(pageWidth / 2 - 40, pageHeight - 45, pageWidth / 2 + 40, pageHeight - 45);
            d.setTextColor(0, 0, 0);
            d.setFontSize(10);
            d.setFont('helvetica', 'bold');
            d.text('ASSINATURA DO RESPONSÁVEL', pageWidth / 2, pageHeight - 40, { align: 'center' });
            d.setFont('helvetica', 'normal');
            d.setFontSize(8);
            d.text(`levy.souza1993@gmail.com`, pageWidth / 2, pageHeight - 35, { align: 'center' });
            d.text(`Data: ${new Date().toLocaleDateString('pt-BR')} - Hora: ${new Date().toLocaleTimeString('pt-BR')}`, pageWidth / 2, pageHeight - 30, { align: 'center' });
          }
        }
      };

      addFooter(doc);

      doc.save(`relatorio_completo_sst360_${dataInicio}_${dataFim}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Erro ao gerar PDF detalhado.');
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
        <h1 className="text-2xl font-black text-sst-blue dark:text-white uppercase tracking-tighter">Relatório Geral</h1>
      </div>

      <div className="bg-white dark:bg-dark-card p-8 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-white/5 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Data Inicial</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="date" 
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full pl-12 pr-4 py-5 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all shadow-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black text-sst-blue dark:text-gray-400 uppercase tracking-[0.2em] mb-3 px-2">Data Final</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="date" 
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full pl-12 pr-4 py-5 rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-gray-50 dark:bg-dark-accent text-gray-800 dark:text-white font-bold focus:border-sst-blue transition-all shadow-sm"
              />
            </div>
          </div>
        </div>

        <button 
          onClick={fetchReport}
          disabled={loading}
          className="w-full bg-sst-blue hover:bg-sst-blue/90 text-white font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 uppercase tracking-widest text-xs"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <BarChart3 className="w-6 h-6" />}
          {loading ? 'Buscando Dados...' : 'Atualizar Dados'}
        </button>
      </div>

      {reportData && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-sst-blue/5 dark:bg-sst-blue/10 p-8 rounded-[2.5rem] border-2 border-sst-blue/20 dark:border-white/5">
              <p className="text-[10px] font-black text-sst-blue dark:text-sst-cyan uppercase tracking-widest mb-2">APRs</p>
              <p className="text-4xl font-black text-sst-blue dark:text-white tracking-tighter">{reportData.aprs}</p>
            </div>
            <div className="bg-sst-green/5 dark:bg-sst-green/10 p-8 rounded-[2.5rem] border-2 border-sst-green/20 dark:border-white/5">
              <p className="text-[10px] font-black text-sst-green dark:text-sst-green uppercase tracking-widest mb-2">Inspeções</p>
              <p className="text-4xl font-black text-sst-green dark:text-white tracking-tighter">{reportData.inspecoes}</p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-8 rounded-[2.5rem] border-2 border-red-100 dark:border-red-900/30">
              <p className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest mb-2">Não Conf.</p>
              <p className="text-4xl font-black text-red-700 dark:text-red-300 tracking-tighter">{reportData.ncs}</p>
            </div>
          </div>

          {/* Charts Preview Section */}
          <div ref={chartRef} className="bg-white dark:bg-dark-card p-8 rounded-[3rem] border border-gray-100 dark:border-white/5 shadow-sm space-y-8">
            <h3 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-widest px-2 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Análise Visual do Período
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-64">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">Distribuição de Atividades</p>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'APRs', value: reportData.aprs },
                        { name: 'Inspeções', value: reportData.inspecoes },
                        { name: 'NCs', value: reportData.ncs }
                      ]}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#00a859" />
                      <Cell fill="#00509d" />
                      <Cell fill="#e60012" />
                    </Pie>
                    <RechartsTooltip />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="h-64">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">Matriz de Riscos (PGR)</p>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Baixo', value: reportData.pgrList.filter((p:any) => p.nivel_risco <= 4).length },
                    { name: 'Médio', value: reportData.pgrList.filter((p:any) => p.nivel_risco > 4 && p.nivel_risco <= 9).length },
                    { name: 'Alto', value: reportData.pgrList.filter((p:any) => p.nivel_risco > 9).length }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                    <RechartsTooltip />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      <Cell fill="#00a859" />
                      <Cell fill="#eab308" />
                      <Cell fill="#e60012" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Lists Preview */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-sst-blue dark:text-white uppercase tracking-widest px-2">Detalhamento do Período</h3>
            
            {reportData.ncsList.length > 0 && (
              <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-6 border border-red-100 dark:border-red-900/20 shadow-sm">
                <h4 className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-4 px-2">Não Conformidades Críticas</h4>
                <div className="space-y-3">
                  {reportData.ncsList.map((nc: any) => (
                    <div key={nc.id} className="p-4 bg-red-50/50 dark:bg-red-900/10 rounded-2xl flex justify-between items-center">
                      <div>
                        <p className="text-xs font-black text-red-700 dark:text-red-300 uppercase">{nc.equipamento}</p>
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase mt-1">{nc.pergunta}</p>
                      </div>
                      <span className="text-[10px] font-black text-red-600">{new Date(nc.data).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-6 border border-gray-100 dark:border-white/5 shadow-sm">
                <h4 className="text-[10px] font-black text-sst-blue uppercase tracking-widest mb-4 px-2">Últimas APRs</h4>
                <div className="space-y-3">
                  {reportData.aprsList.slice(0, 5).map((apr: any) => (
                    <div key={apr.id} className="p-4 bg-gray-50 dark:bg-dark-accent rounded-2xl">
                      <p className="text-xs font-black text-sst-blue dark:text-white uppercase truncate">{apr.atividade}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{apr.local}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-6 border border-gray-100 dark:border-white/5 shadow-sm">
                <h4 className="text-[10px] font-black text-sst-green uppercase tracking-widest mb-4 px-2">Últimas Inspeções</h4>
                <div className="space-y-3">
                  {reportData.inspecoesList.slice(0, 5).map((ins: any) => (
                    <div key={ins.id} className="p-4 bg-gray-50 dark:bg-dark-accent rounded-2xl">
                      <p className="text-xs font-black text-sst-green dark:text-white uppercase truncate">{ins.equipamento}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">{ins.inspetor}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={exportPDF}
            className="w-full bg-sst-green hover:bg-sst-green/90 text-white font-black py-6 rounded-3xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
          >
            <FileDown className="w-6 h-6" />
            Gerar Relatório Detalhado (PDF)
          </button>
        </motion.div>
      )}
    </div>
  );
}
