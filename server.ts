import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('sst360.db');

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS Funcionarios (
    id TEXT PRIMARY KEY,
    nome TEXT,
    cpf TEXT,
    funcao TEXT
  );

  CREATE TABLE IF NOT EXISTS EPIs (
    id TEXT PRIMARY KEY,
    nome TEXT,
    ca TEXT,
    validade_ca TEXT
  );

  CREATE TABLE IF NOT EXISTS APR (
    id TEXT PRIMARY KEY,
    local TEXT,
    atividade TEXT,
    riscos TEXT,
    foto_url TEXT,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS Inspecoes (
    id TEXT PRIMARY KEY,
    equipamento TEXT,
    inspetor TEXT,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS Itens_Inspecao (
    id TEXT PRIMARY KEY,
    id_inspecao TEXT,
    pergunta TEXT,
    resposta TEXT,
    observacao TEXT,
    FOREIGN KEY(id_inspecao) REFERENCES Inspecoes(id)
  );

  CREATE TABLE IF NOT EXISTS DDS (
    id TEXT PRIMARY KEY,
    tema TEXT,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS Assinaturas_DDS (
    id TEXT PRIMARY KEY,
    id_dds TEXT,
    id_funcionario TEXT,
    assinatura_base64 TEXT,
    FOREIGN KEY(id_dds) REFERENCES DDS(id)
  );

  CREATE TABLE IF NOT EXISTS PGR_Riscos (
    id TEXT PRIMARY KEY,
    setor TEXT,
    perigo TEXT,
    probabilidade INTEGER,
    severidade INTEGER,
    nivel_risco INTEGER,
    status_acao TEXT
  );

  CREATE TABLE IF NOT EXISTS FDS_Produtos (
    id TEXT PRIMARY KEY,
    nome TEXT,
    perigos TEXT,
    epi_obrigatorio TEXT,
    primeiros_socorros TEXT,
    foto_rotulo_url TEXT
  );

  CREATE TABLE IF NOT EXISTS Fotos (
    id TEXT PRIMARY KEY,
    descricao TEXT,
    foto_base64 TEXT,
    data TEXT
  );

  -- Ensure default DDS exists for the mock
  INSERT OR IGNORE INTO DDS (id, tema, data) VALUES ('dds-123', 'Segurança em Altura', '2026-03-09T00:00:00.000Z');
`);

// Seed some data if empty
const funcionarioCount = db.prepare('SELECT COUNT(*) as count FROM Funcionarios').get() as { count: number };
if (funcionarioCount.count === 0) {
  db.prepare('INSERT INTO Funcionarios (id, nome, cpf, funcao) VALUES (?, ?, ?, ?)').run('1', 'João Silva', '123.456.789-00', 'Técnico de Manutenção');
  db.prepare('INSERT INTO Funcionarios (id, nome, cpf, funcao) VALUES (?, ?, ?, ?)').run('2', 'Maria Oliveira', '987.654.321-11', 'Auxiliar de Operações');
  db.prepare('INSERT INTO FDS_Produtos (id, nome, perigos, epi_obrigatorio, primeiros_socorros) VALUES (?, ?, ?, ?, ?)').run('1', 'Álcool 70%', 'Inflamável', 'Luvas, Máscara', 'Lavar com água em abundância');
  db.prepare('INSERT INTO FDS_Produtos (id, nome, perigos, epi_obrigatorio, primeiros_socorros) VALUES (?, ?, ?, ?, ?)').run('2', 'Ácido Sulfúrico', 'Corrosivo, Tóxico', 'Luvas de PVC, Avental, Óculos', 'Não induzir vômito, procurar médico');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post('/api/apr', (req, res) => {
    try {
      const { id, local, atividade, riscos, foto_url, data } = req.body;
      db.prepare('INSERT OR REPLACE INTO APR (id, local, atividade, riscos, foto_url, data) VALUES (?, ?, ?, ?, ?, ?)').run(id, local, atividade, riscos, foto_url, data);
      res.json({ success: true });
    } catch (error: any) {
      console.error('APR Save Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/funcionarios', (req, res) => {
    try {
      const { id, nome, cpf, funcao } = req.body;
      db.prepare('INSERT OR REPLACE INTO Funcionarios (id, nome, cpf, funcao) VALUES (?, ?, ?, ?)').run(id, nome, cpf, funcao);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Funcionario Save Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/funcionarios', (req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM Funcionarios ORDER BY nome ASC').all();
      res.json(rows);
    } catch (error: any) {
      console.error('Funcionario Fetch Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/fds/novo', (req, res) => {
    try {
      const { id, nome, perigos, epi_obrigatorio, primeiros_socorros, foto_rotulo_url } = req.body;
      db.prepare('INSERT OR REPLACE INTO FDS_Produtos (id, nome, perigos, epi_obrigatorio, primeiros_socorros, foto_rotulo_url) VALUES (?, ?, ?, ?, ?, ?)').run(id, nome, perigos, epi_obrigatorio, primeiros_socorros, foto_rotulo_url);
      res.json({ success: true });
    } catch (error: any) {
      console.error('FDS Save Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/funcionarios/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM Funcionarios WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Funcionario Delete Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/fds/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM FDS_Produtos WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error('FDS Delete Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/apr/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM APR WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error('APR Delete Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/pgr/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM PGR_Riscos WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error('PGR Delete Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/inspecoes/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM Itens_Inspecao WHERE id_inspecao = ?').run(id);
      db.prepare('DELETE FROM Inspecoes WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Inspecao Delete Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Fotos Endpoints
  app.get('/api/fotos', (req, res) => {
    try {
      const fotos = db.prepare('SELECT * FROM Fotos ORDER BY data DESC').all();
      res.json(fotos);
    } catch (error: any) {
      console.error('Fotos Fetch Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/fotos', (req, res) => {
    try {
      const { id, descricao, foto_base64, data } = req.body;
      db.prepare('INSERT INTO Fotos (id, descricao, foto_base64, data) VALUES (?, ?, ?, ?)').run(id, descricao, foto_base64, data);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Fotos Save Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/fotos/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM Fotos WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Fotos Delete Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/inspecoes', (req, res) => {
    try {
      const { id, equipamento, inspetor, data, itens } = req.body;
      db.prepare('INSERT OR REPLACE INTO Inspecoes (id, equipamento, inspetor, data) VALUES (?, ?, ?, ?)').run(id, equipamento, inspetor, data);
      const insertItem = db.prepare('INSERT OR REPLACE INTO Itens_Inspecao (id, id_inspecao, pergunta, resposta, observacao) VALUES (?, ?, ?, ?, ?)');
      for (const item of itens) {
        insertItem.run(item.id, id, item.pergunta, item.resposta, item.observacao);
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error('Inspecao Save Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/dds/assinar', (req, res) => {
    try {
      const { id, id_dds, id_funcionario, assinatura_base64 } = req.body;
      db.prepare('INSERT OR REPLACE INTO Assinaturas_DDS (id, id_dds, id_funcionario, assinatura_base64) VALUES (?, ?, ?, ?)').run(id, id_dds, id_funcionario, assinatura_base64);
      res.json({ success: true });
    } catch (error: any) {
      console.error('DDS Sign Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/pgr', (req, res) => {
    try {
      const { id, setor, perigo, probabilidade, severidade, nivel_risco, status_acao } = req.body;
      db.prepare('INSERT OR REPLACE INTO PGR_Riscos (id, setor, perigo, probabilidade, severidade, nivel_risco, status_acao) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, setor, perigo, probabilidade, severidade, nivel_risco, status_acao);
      res.json({ success: true });
    } catch (error: any) {
      console.error('PGR Save Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/pgr', (req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM PGR_Riscos ORDER BY id DESC').all();
      res.json(rows);
    } catch (error: any) {
      console.error('PGR Fetch Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/apr', (req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM APR ORDER BY data DESC').all();
      res.json(rows);
    } catch (error: any) {
      console.error('APR Fetch Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/inspecoes', (req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM Inspecoes ORDER BY data DESC').all();
      res.json(rows);
    } catch (error: any) {
      console.error('Inspecao Fetch Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/fds/pesquisa', (req, res) => {
    try {
      const { nome } = req.query;
      const query = nome ? `%${nome}%` : '%';
      const produtos = db.prepare('SELECT * FROM FDS_Produtos WHERE nome LIKE ? COLLATE NOCASE').all(query);
      res.json(produtos);
    } catch (error: any) {
      console.error('FDS Search Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/dashboard/summary', (req, res) => {
    try {
      const aprs = db.prepare('SELECT COUNT(*) as count FROM APR').get() as { count: number };
      const pgr_atrasados = db.prepare("SELECT COUNT(*) as count FROM PGR_Riscos WHERE status_acao = 'Atrasado'").get() as { count: number };
      const epis_vencendo = db.prepare("SELECT COUNT(*) as count FROM EPIs WHERE validade_ca < date('now', '+30 days')").get() as { count: number };
      
      res.json({
        aprs_emitidas: aprs.count,
        pgr_atrasados: pgr_atrasados.count,
        epis_vencendo: epis_vencendo.count
      });
    } catch (error: any) {
      console.error('Dashboard Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/relatorios/geral', (req, res) => {
    try {
      const { dataInicio, dataFim } = req.query;
      // Adjust dataFim to include the entire day
      const endDay = `${dataFim}T23:59:59.999Z`;
      
      // Summary counts
      const aprsCount = db.prepare('SELECT COUNT(*) as count FROM APR WHERE data BETWEEN ? AND ?').get(dataInicio, endDay) as { count: number };
      const inspecoesCount = db.prepare('SELECT COUNT(*) as count FROM Inspecoes WHERE data BETWEEN ? AND ?').get(dataInicio, endDay) as { count: number };
      const ncsCount = db.prepare("SELECT COUNT(*) as count FROM Itens_Inspecao i JOIN Inspecoes ins ON i.id_inspecao = ins.id WHERE ins.data BETWEEN ? AND ? AND i.resposta = 'Não Conforme'").get(dataInicio, endDay) as { count: number };
      
      // Detailed data
      const aprsList = db.prepare('SELECT * FROM APR WHERE data BETWEEN ? AND ? ORDER BY data DESC').all(dataInicio, endDay);
      const inspecoesList = db.prepare('SELECT * FROM Inspecoes WHERE data BETWEEN ? AND ? ORDER BY data DESC').all(dataInicio, endDay);
      const ncsList = db.prepare(`
        SELECT i.*, ins.equipamento, ins.data, ins.inspetor 
        FROM Itens_Inspecao i 
        JOIN Inspecoes ins ON i.id_inspecao = ins.id 
        WHERE ins.data BETWEEN ? AND ? AND i.resposta = 'Não Conforme'
        ORDER BY ins.data DESC
      `).all(dataInicio, endDay);
      
      const pgrList = db.prepare('SELECT * FROM PGR_Riscos ORDER BY nivel_risco DESC').all();
      
      const fotosList = db.prepare('SELECT * FROM Fotos WHERE data BETWEEN ? AND ? ORDER BY data DESC').all(dataInicio, endDay);

      res.json({
        aprs: aprsCount.count,
        inspecoes: inspecoesCount.count,
        ncs: ncsCount.count,
        aprsList,
        inspecoesList,
        ncsList,
        pgrList,
        fotosList,
        periodo: `${dataInicio} a ${dataFim}`
      });
    } catch (error: any) {
      console.error('Report Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
