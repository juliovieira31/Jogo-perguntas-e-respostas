const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;
const db = new Database(path.join(__dirname, 'perguntas.db'));

db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS perguntas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    categoria TEXT NOT NULL,
    pergunta TEXT NOT NULL,
    resposta TEXT NOT NULL,
    dificuldade TEXT NOT NULL CHECK (dificuldade IN ('fácil', 'intermediário', 'difícil')),
    criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const dificuldades = ['fácil', 'intermediário', 'difícil'];
function validar(dados, parcial = false) {
  const erros = [];
  for (const campo of ['categoria', 'pergunta', 'resposta', 'dificuldade']) {
    if (!parcial || dados[campo] !== undefined) {
      if (typeof dados[campo] !== 'string' || !dados[campo].trim()) erros.push(`O campo '${campo}' é obrigatório e deve ser um texto.`);
    }
  }
  if (dados.dificuldade !== undefined && !dificuldades.includes(dados.dificuldade)) {
    erros.push("A dificuldade deve ser 'fácil', 'intermediário' ou 'difícil'.");
  }
  return erros;
}

// Health check
app.get('/api', (req, res) => res.json({ mensagem: 'API de Perguntas e Respostas funcionando!', versao: '1.0.0' }));

// READ: lista e pesquisa por categoria, pergunta ou dificuldade
app.get('/api/perguntas', (req, res) => {
  const { busca, categoria, dificuldade } = req.query;
  let sql = 'SELECT id, categoria, pergunta, resposta, dificuldade, criado_em FROM perguntas WHERE 1=1';
  const params = {};
  if (busca) { sql += ' AND (categoria LIKE @busca OR pergunta LIKE @busca OR resposta LIKE @busca)'; params.busca = `%${busca}%`; }
  if (categoria) { sql += ' AND categoria LIKE @categoria'; params.categoria = `%${categoria}%`; }
  if (dificuldade) { sql += ' AND dificuldade = @dificuldade'; params.dificuldade = dificuldade; }
  sql += ' ORDER BY id DESC';
  res.json(db.prepare(sql).all(params));
});

// READ: busca uma pergunta pelo ID
app.get('/api/perguntas/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM perguntas WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ erro: 'Pergunta não encontrada.' });
  res.json(item);
});

// CREATE
app.post('/api/perguntas', (req, res) => {
  const erros = validar(req.body);
  if (erros.length) return res.status(400).json({ erros });
  const { categoria, pergunta, resposta, dificuldade } = req.body;
  const resultado = db.prepare('INSERT INTO perguntas (categoria, pergunta, resposta, dificuldade) VALUES (?, ?, ?, ?)')
    .run(categoria.trim(), pergunta.trim(), resposta.trim(), dificuldade);
  const novo = db.prepare('SELECT * FROM perguntas WHERE id = ?').get(resultado.lastInsertRowid);
  res.status(201).json(novo);
});

// UPDATE
app.put('/api/perguntas/:id', (req, res) => {
  const atual = db.prepare('SELECT * FROM perguntas WHERE id = ?').get(req.params.id);
  if (!atual) return res.status(404).json({ erro: 'Pergunta não encontrada.' });
  const erros = validar(req.body);
  if (erros.length) return res.status(400).json({ erros });
  const { categoria, pergunta, resposta, dificuldade } = req.body;
  db.prepare('UPDATE perguntas SET categoria = ?, pergunta = ?, resposta = ?, dificuldade = ? WHERE id = ?')
    .run(categoria.trim(), pergunta.trim(), resposta.trim(), dificuldade, req.params.id);
  res.json(db.prepare('SELECT * FROM perguntas WHERE id = ?').get(req.params.id));
});

// DELETE
app.delete('/api/perguntas/:id', (req, res) => {
  const resultado = db.prepare('DELETE FROM perguntas WHERE id = ?').run(req.params.id);
  if (!resultado.changes) return res.status(404).json({ erro: 'Pergunta não encontrada.' });
  res.json({ mensagem: 'Pergunta excluída com sucesso.' });
});

app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota da API não encontrada.' }));
app.listen(PORT, () => console.log(`Servidor iniciado: http://localhost:${PORT}`));
