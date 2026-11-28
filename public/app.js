const API = '/api/perguntas';
const $ = (id) => document.getElementById(id);
const form = $('formPergunta');

function mensagem(texto, erro = false) {
  $('mensagem').textContent = texto;
  $('mensagem').style.color = erro ? '#b13b3b' : '#267447';
}
async function requisicao(url, opcoes = {}) {
  const resposta = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opcoes });
  const dados = resposta.status === 204 ? null : await resposta.json();
  if (!resposta.ok) throw new Error(dados?.erro || dados?.erros?.join(' ') || 'Não foi possível concluir a operação.');
  return dados;
}
async function carregarPerguntas() {
  const termo = $('busca').value.trim();
  $('lista').innerHTML = '<div class="vazio">Carregando perguntas...</div>';
  try {
    const itens = await requisicao(`${API}${termo ? `?busca=${encodeURIComponent(termo)}` : ''}`);
    $('contador').textContent = `${itens.length} pergunta(s) encontrada(s)`;
    if (!itens.length) { $('lista').innerHTML = '<div class="vazio">Nenhuma pergunta encontrada. Cadastre a primeira!</div>'; return; }
    $('lista').innerHTML = itens.map(item => `
      <article class="pergunta-card">
        <div class="card-topo"><span class="categoria">${escapar(item.categoria)}</span><span class="nivel">${escapar(item.dificuldade)} · ID ${item.id}</span></div>
        <h3>${escapar(item.pergunta)}</h3><p class="resposta"><strong>Resposta:</strong> ${escapar(item.resposta)}</p>
        <div class="card-acoes"><button class="secundario" onclick="editar(${item.id})">Editar</button><button class="btn-excluir" onclick="excluirPergunta(${item.id})">Excluir</button></div>
      </article>`).join('');
  } catch (e) { $('lista').innerHTML = `<div class="vazio">${escapar(e.message)}</div>`; }
}
function escapar(valor) { return String(valor).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = $('id').value;
  const corpo = { categoria: $('categoria').value.trim(), pergunta: $('pergunta').value.trim(), resposta: $('resposta').value.trim(), dificuldade: $('dificuldade').value };
  try {
    await requisicao(id ? `${API}/${id}` : API, { method: id ? 'PUT' : 'POST', body: JSON.stringify(corpo) });
    mensagem(id ? 'Pergunta atualizada com sucesso!' : 'Pergunta cadastrada com sucesso!');
    limparFormulario(); await carregarPerguntas();
  } catch (e) { mensagem(e.message, true); }
});
async function editar(id) {
  try {
    const item = await requisicao(`${API}/${id}`);
    $('id').value = item.id; $('categoria').value = item.categoria; $('pergunta').value = item.pergunta;
    $('resposta').value = item.resposta; $('dificuldade').value = item.dificuldade;
    $('tituloForm').textContent = `Editar pergunta #${id}`; $('btnSalvar').textContent = 'Salvar alterações'; $('btnCancelar').classList.remove('oculto');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) { mensagem(e.message, true); }
}
async function excluirPergunta(id) {
  if (!confirm(`Deseja realmente excluir a pergunta ${id}?`)) return;
  try { await requisicao(`${API}/${id}`, { method: 'DELETE' }); mensagem('Pergunta excluída com sucesso!'); await carregarPerguntas(); }
  catch (e) { mensagem(e.message, true); }
}
function limparFormulario() { form.reset(); $('id').value = ''; $('tituloForm').textContent = 'Cadastrar nova pergunta'; $('btnSalvar').textContent = 'Salvar pergunta'; $('btnCancelar').classList.add('oculto'); }
$('btnCancelar').addEventListener('click', limparFormulario);
$('btnBuscar').addEventListener('click', carregarPerguntas);
$('busca').addEventListener('keydown', e => { if (e.key === 'Enter') carregarPerguntas(); });
$('btnAtualizar').addEventListener('click', carregarPerguntas);
carregarPerguntas();
