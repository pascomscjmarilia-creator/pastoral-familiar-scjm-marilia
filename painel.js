// ============================================================
// PAINEL DE CASAMENTOS — Pastoral Familiar · Paróquia Sagrado Coração de Jesus (Marília/SP)
// Lê e grava na planilha privada Pastoral_Familiar_Casamentos, com login do Google.
// Nomes e telefones (noivos e celebrantes) ficam SÓ na planilha: nunca escreva esses dados neste arquivo.
// ============================================================

// ===== O QUE PODE SER TROCADO — mude só o texto entre aspas =====
const TITULO_PAINEL = 'Pastoral Familiar — Casamentos';
const TITULO_SECAO = '💍 Casamentos programados';
const TITULO_TABELA = 'Agenda de Casamentos — Pastoral Familiar';
// Colunas da aba "Tabela": [nome que aparece, o que mostra]. Pode renomear, mudar a ordem ou apagar a linha.
const COLUNAS_TABELA = [
  ['Dia', 'dia'],
  ['Dia da semana', 'semana'],
  ['Hora', 'hora'],
  ['Noivos', 'noivos'],
  ['Local', 'local'],
  ['Celebrante', 'celebrante'],
  ['Situação', 'situacao'],
];
const LOCAIS = ['Igreja Matriz', 'Capela N. S. de Nazaré', 'Comunidade Santo Expedito', 'Outra Paróquia'];
const LOCAL_FORA = 'Outra Paróquia'; // casamento fora daqui: não disputa horário nem segue as datas bloqueadas
// Dias em que não se marca casamento: ['dia/mês/ano', 'motivo'].
const DATAS_BLOQUEADAS = [
  ['05/03/2027', '24 horas para o Senhor'],
  ['06/03/2027', '24 horas para o Senhor'],
  ['27/03/2027', 'Vigília Pascal'],
];
// Os nomes dos padres são cadastrados no próprio painel (aba Celebrantes), não aqui.
const FUNCOES = ['Pároco', 'Vigário', 'Diácono', 'Padre convidado'];
const TIPOS = ['Celebração do Matrimônio (sem missa)', 'Missa com Matrimônio'];
// Documentos: [nome curto gravado na planilha, texto que aparece na ficha]. Não troque o nome curto depois de usado.
const DOCS = [
  ['Nascimento', 'Certidão de nascimento atualizada (fotocópia)'],
  ['Batismo', 'Certidão de batismo (emitida até 6 meses antes do casamento)'],
  ['Curso de noivos', 'Comprovante do Encontro de Preparação para Noivos'],
  ['Residência', 'Comprovante de residência (fotocópia)'],
  ['Proclamas', 'Proclamas do civil (fotocópia)'],
  ['Testemunhas', 'Nomes das duas testemunhas que assinam a ata'],
  ['Certidão civil', 'Depois da cerimônia: certidão de casamento civil (fotocópia)'],
];
const DOC_DEPOIS = 'Certidão civil'; // só é cobrado depois de "Realizado"
// Horários de missa, só para o aviso de "muito perto da missa" (0 = domingo ... 6 = sábado).
const MISSAS = {
  'Igreja Matriz': { 0: ['10:00', '19:00'], 2: ['07:00'], 3: ['07:00'], 4: ['07:00'], 5: ['07:00'], 6: ['07:00', '19:30'] },
  'Capela N. S. de Nazaré': { 0: ['17:00'], 4: ['19:30'] },
};
// ================================================================

const CONFIG = {
  CLIENT_ID: '172692599350-9ssc0ir4r4j4rtn3v7ksd5i6un41damc.apps.googleusercontent.com',
  SHEET_ID: '1T-6GR06jRsaWBtxpZaK5ovHnfq4WhjAhe14_SdsDEFw',
  // Conta que prepara a planilha na primeira vez e entra mesmo se a aba de acesso for apagada.
  CONTAS_RESERVA: ['pascomscjmarilia@gmail.com'],
};

// As situações têm regras no código: mude o nome só se mudar também o restante.
const SITUACOES = ['Pré-reserva', 'Reservado', 'Documentação', 'Pronto', 'Realizado', 'Cancelado'];
const ABA = 'Casamentos';
const ABA_ACESSO = 'Acesso_Painel';
const COLUNAS = ['ID', 'Data', 'Horário', 'Local', 'Celebrante', 'Noivo', 'WhatsApp do noivo', 'Noiva', 'WhatsApp da noiva', 'Tipo', 'Efeito civil', 'Ensaio', 'Situação', 'Documentos entregues', 'Observação', 'Cadastrado por', 'Atualizado em'];
const COLUNAS_ACESSO = ['E-mail', 'Nome', 'Ativo', 'Observação'];
const ABA_CELEB = 'Celebrantes';
const COLUNAS_CELEB = ['Nome', 'WhatsApp', 'Função', 'Ativo'];
const A_DEFINIR = 'A definir';

let token = null, clienteGoogle = null, usuario = '', dentro = false;
let lista = [], linhasSemData = 0;
let editando = null, voltarPara = 'agenda';
let celebrantes = [], editandoCeleb = null;

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const dois = n => String(n).padStart(2, '0');

// ---------- datas ----------
const hoje = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const dia = t => { const [a, m, d] = t.split('-').map(Number); return new Date(a, m - 1, d); };
const br = t => (t ? dia(t).toLocaleDateString('pt-BR') : '');
const faltam = t => Math.round((dia(t) - hoje()) / 86400000);
const agora = () => { const d = new Date(); return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} ${dois(d.getHours())}:${dois(d.getMinutes())}:${dois(d.getSeconds())}`; };

// "19/12/2026" ou "2026-12-19" -> "2026-12-19" ('' se não for uma data de verdade)
function lerData(s) {
  s = String(s || '').trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/), a, me, d;
  if (m) [, d, me, a] = m.map(Number);
  else if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) [, a, me, d] = m.map(Number);
  else return '';
  const x = new Date(a, me - 1, d);
  return x.getMonth() === me - 1 && x.getDate() === d ? `${a}-${dois(me)}-${dois(d)}` : '';
}
const lerHora = s => { const m = String(s || '').match(/(\d{1,2})[:h](\d{2})/); return m ? `${dois(m[1])}:${m[2]}` : ''; };
const lerEnsaio = s => { const d = lerData(s), h = lerHora(String(s || '').split(/[ T]/)[1] || ''); return d && h ? `${d}T${h}` : ''; };
const ensaioTexto = v => (v ? `${br(v.slice(0, 10))} ${v.slice(11, 16)}` : '');

// ---------- WhatsApp ----------
const soNumero = t => String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
const numeroValido = n => /^\d{10,11}$/.test(n);
const formatarNumero = n => `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}`;
const acharCelebrante = nome => celebrantes.find(c => semAcento(c.nome) === semAcento(nome));
const zapDoCelebrante = nome => { const n = soNumero((acharCelebrante(nome) || {}).tel); return numeroValido(n) ? formatarNumero(n) : ''; };
const faltaZap = nome => !!nome && nome !== A_DEFINIR && !zapDoCelebrante(nome);

// ---------- planilha ----------
const completar = (l, n) => Array.from({ length: n }, (_, i) => String(l && l[i] != null ? l[i] : ''));

async function api(caminho, metodo, corpo) {
  const resp = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + CONFIG.SHEET_ID + caminho, {
    method: metodo || 'GET',
    headers: corpo ? { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } : { Authorization: 'Bearer ' + token },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (!resp.ok) throw Object.assign(new Error('HTTP ' + resp.status), { status: resp.status });
  return resp.json();
}
const lerValores = async faixa => (await api('/values/' + encodeURIComponent(faixa))).values || [];
// RAW: o que for digitado é guardado como texto, nunca como fórmula.
const escreverLinha = (faixa, linha) => api('/values/' + encodeURIComponent(faixa) + '?valueInputOption=RAW', 'PUT', { values: [linha] });
const acrescentarLinha = (aba, linha) => api('/values/' + encodeURIComponent(aba + '!A1') + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', 'POST', { values: [linha] });

function explicar(e) {
  if (e && e.aviso) return e.aviso;
  const s = e && e.status;
  if (s === 401) return 'Sua entrada com o Google venceu. Toque em "Entrar de novo" e salve outra vez: o que você escreveu continua na tela.';
  if (s === 403) return 'Sua conta não tem permissão na planilha dos casamentos. Peça para compartilhá-la com você como Editor.';
  if (s === 404) return 'Não encontrei a planilha dos casamentos. Avise a equipe técnica.';
  if (s === 400) return 'Não encontrei a aba "' + ABA + '" na planilha. Confira se o nome continua exatamente assim.';
  if (s === 429) return 'O Google está limitando os acessos agora. Espere 1 minuto e tente de novo.';
  if (s) return 'O Google recusou o pedido (código ' + s + '). Tente de novo em instantes.';
  return 'Sem conexão com o Google. Confira a internet e tente de novo.';
}
const falha = aviso => Object.assign(new Error(aviso), { aviso });

// Cria as abas na primeira entrada da conta de reserva.
async function prepararPlanilha(podeCriar) {
  const titulos = ((await api('?fields=sheets.properties.title')).sheets || []).map(s => s.properties.title);
  const faltando = [ABA, ABA_ACESSO, ABA_CELEB].filter(t => !titulos.includes(t));
  if (faltando.length && (podeCriar || faltando.some(t => t !== ABA_CELEB))) {
    if (!podeCriar) throw falha('A planilha ainda não foi preparada. Entre uma vez com a conta principal da paróquia.');
    await api(':batchUpdate', 'POST', { requests: faltando.map(title => ({ addSheet: { properties: { title, gridProperties: { frozenRowCount: 1 } } } })) });
  }
  if (!podeCriar) return;
  for (const [aba, cab] of [[ABA, COLUNAS], [ABA_ACESSO, COLUNAS_ACESSO], [ABA_CELEB, COLUNAS_CELEB]]) {
    if ((await lerValores(aba + '!1:1')).length) continue;
    await escreverLinha(aba + '!A1', cab);
    if (aba === ABA_ACESSO) await acrescentarLinha(ABA_ACESSO, [usuario, 'Conta principal', 'Sim', 'Criada pelo painel']);
  }
}

// Aba Acesso_Painel: E-mail | Nome | Ativo | Observação. Ativo em branco = Sim.
async function conferirAcesso(email) {
  const reserva = CONFIG.CONTAS_RESERVA.includes(email);
  let linhas;
  try {
    linhas = await lerValores(ABA_ACESSO + '!A:D');
  } catch (e) {
    if (reserva) return;
    if (e.status === 403) throw falha('A conta ' + email + ' ainda não tem acesso. Peça à coordenação para compartilhar a planilha dos casamentos com este e-mail.');
    throw e;
  }
  const linha = linhas.slice(1).find(l => semAcento(l[0]) === email);
  if (linha) {
    if (/^n(ao)?$/.test(semAcento(linha[2]))) throw falha('O acesso da conta ' + email + ' está desativado. Fale com a coordenação.');
    return;
  }
  if (!reserva) throw falha('A conta ' + email + ' não está na lista de acesso. Peça à coordenação para incluir o seu e-mail.');
}

const chave = x => x.id || 'linha-' + x.linha;

function paraRegistro(bruto, linha) {
  const [id, data, hora, local, celebrante, noivo, telNoivo, noiva, telNoiva, tipo, civil, ensaio, sit, docs, obs, cadastradoPor] = bruto;
  return {
    bruto, linha, id, data: lerData(data), hora: lerHora(hora), local, celebrante, noivo, telNoivo, noiva, telNoiva, tipo, obs, cadastradoPor,
    civil: /^s/i.test(civil) ? 'Sim' : 'Não',
    ensaio: lerEnsaio(ensaio),
    sit: SITUACOES.find(s => semAcento(s) === semAcento(sit)) || 'Pré-reserva',
    docs: docs.split(';').map(s => s.trim()).filter(Boolean),
  };
}

function paraLinha(r) {
  return [r.id, br(r.data), r.hora, r.local, r.celebrante, r.noivo, r.telNoivo, r.noiva, r.telNoiva, r.tipo, r.civil, ensaioTexto(r.ensaio), r.sit, r.docs.join('; '), r.obs, r.cadastradoPor, agora() + ' — ' + usuario].map(v => String(v || ''));
}

async function carregar() {
  const valores = await lerValores(ABA + '!A:Q');
  const cab = completar(valores[0], COLUNAS.length);
  if (COLUNAS.some((c, i) => semAcento(cab[i]) !== semAcento(c))) throw falha('Os títulos das colunas da aba "' + ABA + '" foram mudados. Devolva a 1ª linha como estava, para o painel não gravar no lugar errado.');
  const todos = valores.slice(1).map((l, i) => paraRegistro(completar(l, COLUNAS.length), i + 2)).filter(r => r.bruto.slice(1).some(v => v.trim()));
  lista = todos.filter(r => r.data);
  linhasSemData = todos.length - lista.length;
  await carregarCelebrantes();
}

const SEM_ABA_CELEB = 'A aba "Celebrantes" ainda não está pronta na planilha. Saia e entre uma vez com a conta principal da paróquia.';
let celebProntos = false;
async function carregarCelebrantes() {
  let valores = [];
  try {
    valores = await lerValores(ABA_CELEB + '!A:D');
  } catch (e) {
    if (e.status !== 400) throw e; // aba ainda não criada
  }
  const cab = completar(valores[0], COLUNAS_CELEB.length);
  if (valores.length && COLUNAS_CELEB.some((c, i) => semAcento(cab[i]) !== semAcento(c))) throw falha('Os títulos das colunas da aba "' + ABA_CELEB + '" foram mudados. Devolva a 1ª linha como estava.');
  celebProntos = valores.length > 0;
  celebrantes = valores.slice(1).map((l, i) => {
    const bruto = completar(l, COLUNAS_CELEB.length), [nome, tel, funcao, ativo] = bruto;
    return { bruto, linha: i + 2, nome: nome.trim(), tel, funcao, ativo: !/^n(ao)?$/.test(semAcento(ativo)) };
  }).filter(c => c.nome);
}

// Só grava por cima se a linha continua igual à que foi aberta (outra pessoa pode ter mexido).
async function gravarAlteracao(original, novo) {
  const valores = await lerValores(ABA + '!A:Q');
  const i = original.id ? valores.findIndex(l => l[0] === original.id) : original.linha - 1;
  if (i < 1 || !valores[i]) throw falha('Este casamento não está mais na planilha. Toque em 🔄 Atualizar.');
  if (JSON.stringify(completar(valores[i], COLUNAS.length)) !== JSON.stringify(original.bruto)) throw falha('Outra pessoa mudou este casamento enquanto você editava. Nada foi gravado: toque em 🔄 Atualizar e abra de novo.');
  if (!novo.id) novo.id = novoId();
  await escreverLinha(`${ABA}!A${i + 1}:Q${i + 1}`, paraLinha(novo));
}
const novoId = () => 'C' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

// ---------- login ----------
function mostrarErroLogin(msg) { $('loginErro').textContent = msg; $('loginErro').hidden = false; }
function status(msg, tipo) { const s = $('status'); s.textContent = msg || ''; s.className = 'alerta ' + (tipo || 'ok'); s.hidden = !msg; }
function tratarErro(e) { status(explicar(e), 'erro'); $('btnEntrarDeNovo').hidden = !(e && e.status === 401); }

function iniciarGoogle(tentativas) {
  tentativas = tentativas || 0;
  if (!window.google || !window.google.accounts) {
    if (tentativas < 25) setTimeout(() => iniciarGoogle(tentativas + 1), 200);
    else mostrarErroLogin('Não foi possível carregar o login do Google. Confira a internet e recarregue a página.');
    return;
  }
  clienteGoogle = google.accounts.oauth2.initTokenClient({
    client_id: CONFIG.CLIENT_ID,
    scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/userinfo.email',
    callback: async resp => {
      if (resp.error) { mostrarErroLogin('Não foi possível entrar com essa conta Google.'); return; }
      token = resp.access_token;
      await entrar();
    },
  });
  $('btnGoogle').disabled = false;
}

async function entrar() {
  try {
    const perfil = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } })).json();
    const email = String(perfil.email || '').toLowerCase();
    if (dentro) { // renovação da entrada: mantém a tela se for a mesma conta
      if (email !== usuario) { location.reload(); return; }
      $('btnEntrarDeNovo').hidden = true;
      status('Entrada renovada. Pode salvar de novo.');
      return;
    }
    $('loginErro').hidden = true;
    usuario = email;
    const reserva = CONFIG.CONTAS_RESERVA.includes(email);
    await prepararPlanilha(reserva);
    await conferirAcesso(email);
    await carregar();
    dentro = true;
    $('userEmail').textContent = email;
    $('userBox').hidden = false;
    $('loginScreen').hidden = true;
    $('app').hidden = false;
    desenhar();
  } catch (e) {
    mostrarErroLogin(e.status === 403 ? 'Esta conta ainda não tem acesso à planilha dos casamentos. Peça à coordenação para compartilhá-la com o seu e-mail.' : explicar(e));
    token = null;
  }
}

function sair() {
  if (editando && !confirm('Há uma edição que não foi salva. Sair mesmo assim?')) return;
  if (token && window.google && google.accounts) google.accounts.oauth2.revoke(token, () => {});
  token = null;
  location.reload();
}

// ---------- telas ----------
const docsDe = x => DOCS.filter(([curto]) => curto !== DOC_DEPOIS || x.sit === 'Realizado');
const progresso = x => ({ ok: docsDe(x).filter(([c]) => x.docs.includes(c)).length, total: docsDe(x).length });
const atrasado = x => { const p = progresso(x), f = faltam(x.data); return f >= 0 && f <= 60 && p.ok < p.total && x.sit !== 'Cancelado'; };
const classeSit = s => 's-' + s.replace('Pré-reserva', 'Pre').replace('Documentação', 'Documentacao');
const opcoes = (sel, itens) => itens.forEach(v => sel.add(new Option(v, v)));
const ordenar = a => a.slice().sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora));
const nomeMes = t => { const m = dia(t).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return m[0].toUpperCase() + m.slice(1); };

function lembrete(x) {
  const [tel, nome] = [[x.telNoiva, x.noiva], [x.telNoivo, x.noivo]].map(([t, n]) => [soNumero(t), n]).find(([t]) => numeroValido(t)) || [];
  if (!tel) return '';
  const faltando = docsDe(x).filter(([c]) => !x.docs.includes(c)).map(d => d[1]);
  const texto = `Olá, ${nome}! Aqui é da Pastoral Familiar da Paróquia Sagrado Coração de Jesus. Sobre o casamento de ${br(x.data)} às ${x.hora}: ` + (faltando.length ? 'ainda faltam: ' + faltando.join('; ') + '.' : 'está tudo certo com os documentos.');
  return 'https://wa.me/55' + tel + '?text=' + encodeURIComponent(texto);
}

function desenhar() {
  const ativos = lista.filter(x => x.sit !== 'Cancelado' && faltam(x.data) >= 0);
  $('cartoes').innerHTML = [[ativos.filter(x => faltam(x.data) <= 30).length, 'nos próximos 30 dias'], [ativos.filter(atrasado).length, 'com documento atrasado'], [ativos.filter(x => x.sit === 'Pré-reserva').length, 'pré-reservas a confirmar'], [ativos.length, 'marcados daqui para a frente']]
    .map(([n, t]) => `<div class="cartao"><b>${n}</b><span>${t}</span></div>`).join('');
  $('avisoLinhas').hidden = !linhasSemData;
  $('avisoLinhas').textContent = linhasSemData ? `⚠️ ${linhasSemData} linha(s) da planilha estão sem data válida e não aparecem aqui. Corrija na planilha (dia/mês/ano).` : '';

  const q = semAcento($('busca').value), per = $('fPer').value;
  const itens = ordenar(lista.filter(x => (!q || semAcento(x.noivo + ' ' + x.noiva).includes(q)) && (!$('fLocal').value || x.local === $('fLocal').value) && (!$('fSit').value || x.sit === $('fSit').value) && (per === 'todos' || (per === 'proximos') === (faltam(x.data) >= 0))));
  const proximo = itens.find(x => faltam(x.data) >= 0 && x.sit !== 'Cancelado');
  let mes = '', html = '';
  for (const x of itens) {
    const m = nomeMes(x.data);
    if (m !== mes) { mes = m; html += `<tr class="mes"><td colspan="6">${m}</td></tr>`; }
    const p = progresso(x), f = faltam(x.data), link = lembrete(x), k = esc(chave(x));
    html += `<tr class="${x === proximo ? 'proximo' : ''}">
      <td><strong>${br(x.data)}</strong> ${esc(x.hora)}<span class="sub">${dia(x.data).toLocaleDateString('pt-BR', { weekday: 'long' })}${f > 0 ? ' · faltam ' + f + ' dias' : f === 0 ? ' · HOJE' : ''}</span></td>
      <td>${esc(x.noivo)}<br>${esc(x.noiva)}</td>
      <td>${esc(x.local)}<span class="sub">${esc(x.celebrante)}${faltaZap(x.celebrante) && f >= 0 && x.sit !== 'Cancelado' ? ' · ⚠️ sem WhatsApp' : ''}</span></td>
      <td><span class="selo ${classeSit(x.sit)}">${x.sit}</span></td>
      <td><div class="barra"><i style="width:${100 * p.ok / p.total}%"></i></div><span class="${atrasado(x) ? 'atraso' : 'sub'}">${p.ok} de ${p.total}${atrasado(x) ? ' ⚠️' : ''}</span></td>
      <td><div class="acoes"><button class="mini" data-ficha="${k}">📋 Ficha</button><button class="mini" data-editar="${k}">✏️ Editar</button>${link ? `<a class="btn mini" href="${esc(link)}" target="_blank" rel="noopener">💬 Lembrar</a>` : ''}</div></td></tr>`;
  }
  $('corpo').innerHTML = html || '<tr><td colspan="6">Nenhum casamento encontrado.</td></tr>';
  desenharTabela();
  desenharCelebrantes();
  atualizarListaCelebrantes();
}

function desenharTabela() {
  const valor = {
    dia: x => x.data.slice(8),
    semana: x => dia(x.data).toLocaleDateString('pt-BR', { weekday: 'long' }),
    hora: x => x.hora,
    noivos: x => x.noivo + ' e ' + x.noiva,
    local: x => x.local,
    celebrante: x => x.celebrante,
    situacao: x => x.sit,
    observacao: x => x.obs,
  };
  const n = COLUNAS_TABELA.length;
  $('cabTabela').innerHTML = COLUNAS_TABELA.map(([nome]) => `<th>${esc(nome)}</th>`).join('');
  let mes = '', html = '';
  for (const x of ordenar(lista.filter(x => x.sit !== 'Cancelado' && faltam(x.data) >= 0))) {
    const m = nomeMes(x.data);
    if (m !== mes) { mes = m; html += `<tr class="mes"><td colspan="${n}">${m}</td></tr>`; }
    const lapis = `<button type="button" class="mini lapis no-print" data-editar="${esc(chave(x))}" title="Editar" aria-label="Editar ${esc(x.noivo)} e ${esc(x.noiva)}">✏️</button>`;
    html += '<tr>' + COLUNAS_TABELA.map(([, campo], k) => `<td${campo === 'dia' ? ' class="dia"' : ''}>${esc(valor[campo](x))}${k === 0 ? lapis : ''}</td>`).join('') + '</tr>';
  }
  $('corpoTabela').innerHTML = html || `<tr><td colspan="${n}">Nenhum casamento marcado.</td></tr>`;
}

const ABAS = [['bAgenda', 'agenda'], ['bTabela', 'tabela'], ['bNovo', 'novo'], ['bCelebrantes', 'celebrantes']];
function mostrar(qual) {
  ABAS.forEach(([b, s]) => { $(s).hidden = s !== qual; $(b).classList.toggle('ativa', s === qual); });
}

// ---------- ficha ----------
function abrirFicha(k) {
  const x = lista.find(i => chave(i) === k);
  if (!x) return;
  const d = (t, v) => `<div><small>${t}</small>${esc(v) || '—'}</div>`;
  $('ficha').innerHTML = `<h2>${esc(x.noivo)} e ${esc(x.noiva)}</h2>
    ${$('modeloAjudaFicha').innerHTML}
    <div class="dados">${d('Data e hora', br(x.data) + ' às ' + x.hora)}${d('Local', x.local)}${d('Celebrante', x.celebrante)}${d('WhatsApp do celebrante', zapDoCelebrante(x.celebrante))}${d('Tipo', x.tipo)}${d('Efeito civil', x.civil)}${d('Ensaio', ensaioTexto(x.ensaio))}${d('WhatsApp do noivo', x.telNoivo)}${d('WhatsApp da noiva', x.telNoiva)}${d('Observação', x.obs)}</div>
    <label>Situação<select id="fichaSit">${SITUACOES.map(s => `<option ${s === x.sit ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <h3>Documentos e etapas</h3>
    <div class="checks">${docsDe(x).map(([curto, texto]) => `<label><input type="checkbox" value="${esc(curto)}" ${x.docs.includes(curto) ? 'checked' : ''}> ${esc(texto)}</label>`).join('')}</div>
    <div id="fichaErro" class="alerta erro" hidden></div>
    <p style="margin-bottom:0"><button class="principal" id="fichaSalvar">💾 Salvar e fechar</button> <button id="fichaEditar">✏️ Editar dados</button> <button id="fichaFechar">Fechar</button></p>`;
  $('fundo').hidden = false;

  const marcado = () => {
    const naTela = [...$('ficha').querySelectorAll('input[type=checkbox]')];
    const fora = x.docs.filter(c => !naTela.some(el => el.value === c)); // preserva o que não aparece agora
    return { sit: $('fichaSit').value, docs: DOCS.map(d => d[0]).filter(c => fora.includes(c) || naTela.some(el => el.value === c && el.checked)).concat(fora.filter(c => !DOCS.some(d => d[0] === c))) };
  };
  const mudou = n => n.sit !== x.sit || n.docs.slice().sort().join() !== x.docs.slice().sort().join();
  let atual = k;
  const guardar = async () => {
    const n = marcado();
    if (!mudou(n)) return true;
    const voltando = x.sit === 'Cancelado' && n.sit !== 'Cancelado';
    const bloqueio = voltando && acharBloqueio(x.data, x.local);
    if (bloqueio) {
      $('fichaErro').textContent = avisoBloqueio(bloqueio) + ' Mude a data em "Editar dados" antes de reativar.';
      $('fichaErro').hidden = false;
      return false;
    }
    const reativando = voltando && acharChoque(x.data, x.hora, x.local, k);
    if (reativando) {
      $('fichaErro').textContent = '⛔ Já há casamento neste local às ' + reativando.hora + '. Mude o horário em "Editar dados" antes de reativar.';
      $('fichaErro').hidden = false;
      return false;
    }
    const botoes = [$('fichaSalvar'), $('fichaEditar')];
    botoes.forEach(b => { b.disabled = true; });
    $('fichaErro').hidden = true;
    try {
      const novo = Object.assign({}, x, n);
      await gravarAlteracao(x, novo);
      atual = chave(novo);
    } catch (e) {
      botoes.forEach(b => { b.disabled = false; });
      $('fichaErro').textContent = explicar(e);
      $('fichaErro').hidden = false;
      $('btnEntrarDeNovo').hidden = e.status !== 401;
      return false;
    }
    try { await carregar(); desenhar(); status('✅ Gravado na planilha.'); } catch (e) { tratarErro(e); }
    return true;
  };
  $('fichaSalvar').onclick = async () => { if (await guardar()) $('fundo').hidden = true; };
  $('fichaEditar').onclick = async () => { if (await guardar()) { $('fundo').hidden = true; editar(atual); } };
  $('fichaFechar').onclick = () => { $('fundo').hidden = true; };
}

// ---------- formulário ----------
const CAMPOS = ['data', 'hora', 'local', 'celebrante', 'noivo', 'noiva', 'telNoivo', 'telNoiva', 'tipo', 'civil', 'ensaio', 'sit', 'obs'];
const f = () => $('form');

function listaNoCampo(sel, itens, atual) {
  sel.length = 0;
  opcoes(sel, itens);
  if (atual && !itens.includes(atual)) sel.add(new Option(atual, atual)); // valor antigo ou digitado na planilha
}
const nomesCelebrantes = () => [A_DEFINIR, ...celebrantes.filter(c => c.ativo).map(c => c.nome).sort((a, b) => a.localeCompare(b, 'pt-BR'))];
function mostrarZap() {
  const nome = f().celebrante.value;
  $('telCelebrante').textContent = nome === A_DEFINIR ? (celebrantes.length ? '' : 'Cadastre os padres na aba ✝️ Celebrantes.') : faltaZap(nome) ? '⚠️ Sem WhatsApp na aba Celebrantes.' : 'WhatsApp: ' + zapDoCelebrante(nome);
}
function atualizarListaCelebrantes() {
  const atual = f().celebrante.value;
  listaNoCampo(f().celebrante, nomesCelebrantes(), atual);
  f().celebrante.value = atual || A_DEFINIR;
  mostrarZap();
}

function prepararCampos(x) {
  listaNoCampo(f().local, LOCAIS, x && x.local);
  listaNoCampo(f().celebrante, nomesCelebrantes(), x && x.celebrante);
  listaNoCampo(f().tipo, TIPOS, x && x.tipo);
  listaNoCampo(f().sit, x ? SITUACOES : SITUACOES.slice(0, 4));
  mostrarZap();
}
function sairDaEdicao() {
  editando = null;
  f().reset();
  prepararCampos(null);
  $('conferencia').innerHTML = '';
  $('faixaEdicao').hidden = $('btnDesistir').hidden = true;
  $('btnSalvar').textContent = '💾 Salvar na planilha';
}
function editar(k) {
  const x = lista.find(i => chave(i) === k);
  if (!x) return;
  const aberta = ['agenda', 'tabela'].find(s => !$(s).hidden) || voltarPara;
  sairDaEdicao();
  voltarPara = aberta;
  editando = x;
  prepararCampos(x);
  CAMPOS.forEach(n => { f()[n].value = x[n] || ''; });
  if (!x.celebrante) f().celebrante.value = A_DEFINIR;
  mostrarZap();
  $('faixaEdicao').textContent = `✏️ Editando o casamento de ${x.noivo} e ${x.noiva} (${br(x.data)}).`;
  $('faixaEdicao').hidden = $('btnDesistir').hidden = false;
  $('btnSalvar').textContent = '💾 Salvar alterações';
  status('');
  mostrar('novo');
  conferir();
  window.scrollTo(0, 0);
}

const minutos = h => h.split(':')[0] * 60 + +h.split(':')[1];
const acharChoque = (data, hora, local, ignorar) => local !== LOCAL_FORA && lista.find(x => chave(x) !== ignorar && x.sit !== 'Cancelado' && x.data === data && x.local === local && x.hora && hora && Math.abs(minutos(x.hora) - minutos(hora)) < 90);
const acharBloqueio = (data, local) => local !== LOCAL_FORA && DATAS_BLOQUEADAS.find(([d]) => lerData(d) === data);
const avisoBloqueio = b => `⛔ Nesta data não se marca casamento: ${b[1]}.`;

function conferir() {
  const data = f().data.value, hora = f().hora.value, local = f().local.value, box = $('conferencia');
  if (!data || !hora) { box.innerHTML = ''; return true; }
  const cancelado = f().sit.value === 'Cancelado', mesmaData = editando && editando.data === data;
  const avisos = [];
  // quem já estava marcado nesse dia e local continua podendo ser editado
  const jaEstava = mesmaData && editando.local === local && editando.sit !== 'Cancelado';
  const bloqueio = !cancelado && !jaEstava && acharBloqueio(data, local);
  if (bloqueio) avisos.push(['erro', avisoBloqueio(bloqueio)]);
  const choque = !cancelado && acharChoque(data, hora, local, editando && chave(editando));
  if (choque) avisos.push(['erro', `⛔ Já há casamento neste local às ${choque.hora}. Escolha outro horário.`]);
  if (!cancelado) (((MISSAS[local] || {})[dia(data).getDay()]) || []).filter(h => Math.abs(minutos(h) - minutos(hora)) < 90).forEach(h => avisos.push(['atencao', `⚠️ Muito perto da missa das ${h} neste local.`]));
  if (!mesmaData && !cancelado) {
    if (faltam(data) < 0) avisos.push(['erro', '⛔ Essa data já passou.']);
    else if (faltam(data) < 183) avisos.push(['atencao', '⚠️ Menos de 6 meses: é o prazo mínimo da secretaria para entregar os documentos.']);
    else if (faltam(data) < 365) avisos.push(['atencao', '⚠️ Menos de 1 ano: conferir o Curso de Noivos com a secretaria.']);
  }
  if (!avisos.length) avisos.push(['ok', '✅ Data e horário livres.']);
  box.innerHTML = avisos.map(([t, m]) => `<div class="alerta ${t}">${esc(m)}</div>`).join('');
  return !avisos.some(a => a[0] === 'erro');
}

async function salvarFormulario(ev) {
  ev.preventDefault();
  const botao = $('btnSalvar');
  if (botao.disabled) return;
  const v = Object.fromEntries(new FormData(f()));
  Object.keys(v).forEach(k => { v[k] = v[k].trim(); });
  if (!v.noivo || !v.noiva) { status('Escreva o nome do noivo e da noiva.', 'erro'); return; }
  const original = editando;
  botao.disabled = true;
  status('Salvando…', 'atencao');
  try {
    await carregar(); // confere o choque com o que está na planilha agora
    if (!conferir()) { status('Veja o aviso em "Data e local". Nada foi gravado.', 'erro'); desenhar(); return; }
    if (original) {
      await gravarAlteracao(original, Object.assign({}, original, v));
    } else {
      await acrescentarLinha(ABA, paraLinha(Object.assign({ id: novoId(), docs: [], cadastradoPor: usuario }, v)));
    }
    const destino = original ? voltarPara : 'agenda';
    sairDaEdicao();
    if (!original) $('fPer').value = 'proximos';
    mostrar(destino);
    status('✅ Gravado na planilha.');
    try { await carregar(); desenhar(); } catch (e) { tratarErro(e); }
  } catch (e) {
    tratarErro(e);
  } finally {
    botao.disabled = false;
  }
}

// ---------- celebrantes ----------
const formCeleb = () => $('formCeleb');
function desenharCelebrantes() {
  const marcados = nome => lista.filter(x => x.sit !== 'Cancelado' && faltam(x.data) >= 0 && semAcento(x.celebrante) === semAcento(nome)).length;
  $('corpoCeleb').innerHTML = celebrantes.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(c => `<tr>
    <td>${esc(c.nome)}</td><td>${esc(c.funcao)}</td><td>${esc(zapDoCelebrante(c.nome)) || '⚠️ sem WhatsApp'}</td>
    <td>${c.ativo ? 'Sim' : 'Não'}</td><td>${marcados(c.nome)}</td>
    <td><button type="button" class="mini" data-celebrante="${c.linha}">✏️ Editar</button></td></tr>`).join('') || '<tr><td colspan="6">Nenhum celebrante cadastrado.</td></tr>';
}
function limparCelebrante() {
  editandoCeleb = null;
  formCeleb().reset();
  $('rotuloAtivo').hidden = $('btnDesistirCeleb').hidden = true;
  $('btnSalvarCeleb').textContent = '💾 Cadastrar celebrante';
}
function editarCelebrante(linha) {
  const c = celebrantes.find(i => i.linha === linha);
  if (!c) return;
  limparCelebrante();
  editandoCeleb = c;
  const form = formCeleb();
  form.nome.value = c.nome;
  form.telefone.value = c.tel;
  listaNoCampo(form.funcao, FUNCOES, c.funcao);
  form.funcao.value = c.funcao || FUNCOES[0];
  form.ativo.checked = c.ativo;
  $('rotuloAtivo').hidden = $('btnDesistirCeleb').hidden = false;
  $('btnSalvarCeleb').textContent = '💾 Salvar alterações';
  status('');
  window.scrollTo(0, 0);
}
async function salvarCelebrante(ev) {
  ev.preventDefault();
  const botao = $('btnSalvarCeleb'), form = formCeleb(), original = editandoCeleb;
  if (botao.disabled) return;
  const nome = form.nome.value.trim().replace(/\s+/g, ' '), numero = soNumero(form.telefone.value);
  if (!nome || semAcento(nome) === semAcento(A_DEFINIR)) { status('Escreva o nome do celebrante.', 'erro'); return; }
  if (!numeroValido(numero)) { status('Escreva o WhatsApp com o DDD, por exemplo (14) 90000-0000. Nada foi gravado.', 'erro'); return; }
  const linha = [nome, formatarNumero(numero), form.funcao.value, !original || form.ativo.checked ? 'Sim' : 'Não'];
  botao.disabled = true;
  status('Salvando…', 'atencao');
  try {
    await carregar();
    if (!celebProntos) throw falha(SEM_ABA_CELEB);
    const repetido = celebrantes.find(c => semAcento(c.nome) === semAcento(nome) && !(original && c.linha === original.linha));
    if (repetido) throw falha('Já existe um celebrante com esse nome. Use o ✏️ Editar da lista.');
    let aTrocar = [];
    if (original) {
      const agoraNaPlanilha = celebrantes.find(c => c.linha === original.linha);
      if (!agoraNaPlanilha || JSON.stringify(agoraNaPlanilha.bruto) !== JSON.stringify(original.bruto)) throw falha('Outra pessoa mudou este cadastro. Nada foi gravado: toque em 🔄 Atualizar e abra de novo.');
      if (original.nome !== nome) aTrocar = lista.filter(x => x.celebrante === original.nome && faltam(x.data) >= 0);
      if (aTrocar.length && !confirm(`Há ${aTrocar.length} casamento(s) marcado(s) com "${original.nome}".\n\nOK: é a mesma pessoa, trocar o nome neles também.\nCancelar: não gravar nada.`)) { status('Nada foi gravado.', 'atencao'); return; }
      await escreverLinha(`${ABA_CELEB}!A${original.linha}:D${original.linha}`, linha);
    } else {
      await acrescentarLinha(ABA_CELEB, linha);
    }
    for (const x of aTrocar) await escreverLinha(`${ABA}!E${x.linha}`, [nome]);
    limparCelebrante();
    status('✅ Gravado na planilha.');
    try { await carregar(); desenhar(); } catch (e) { tratarErro(e); }
  } catch (e) {
    tratarErro(e);
  } finally {
    botao.disabled = false;
  }
}

// ---------- início ----------
function iniciar() {
  $('tituloPainel').textContent = TITULO_PAINEL;
  $('tituloSecao').textContent = TITULO_SECAO;
  $('tituloTabela').textContent = TITULO_TABELA;
  $('linkPlanilha').href = 'https://docs.google.com/spreadsheets/d/' + CONFIG.SHEET_ID + '/edit';
  opcoes($('fLocal'), LOCAIS);
  opcoes($('fSit'), SITUACOES);
  opcoes(formCeleb().funcao, FUNCOES);
  prepararCampos(null);

  document.addEventListener('click', e => {
    const ajuda = e.target.closest('.btn-ajuda');
    if (ajuda) {
      const caixa = ajuda.parentElement.nextElementSibling;
      caixa.hidden = !caixa.hidden;
      ajuda.setAttribute('aria-expanded', String(!caixa.hidden));
      return;
    }
    const ficha = e.target.closest('[data-ficha]');
    if (ficha) { status(''); abrirFicha(ficha.dataset.ficha); return; }
    const celeb = e.target.closest('[data-celebrante]');
    if (celeb) { editarCelebrante(+celeb.dataset.celebrante); return; }
    const lapis = e.target.closest('[data-editar]');
    if (lapis) editar(lapis.dataset.editar);
  });
  ABAS.forEach(([b, s]) => {
    $(b).onclick = () => { if (editando) sairDaEdicao(); limparCelebrante(); status(''); mostrar(s); };
  });
  f().celebrante.addEventListener('change', mostrarZap);
  formCeleb().onsubmit = salvarCelebrante;
  $('btnDesistirCeleb').onclick = () => { limparCelebrante(); status(''); };
  ['busca', 'fLocal', 'fSit', 'fPer'].forEach(i => $(i).addEventListener('input', desenhar));
  ['data', 'hora', 'local', 'sit'].forEach(n => f()[n].addEventListener('change', conferir));
  f().onsubmit = salvarFormulario;
  $('btnDesistir').onclick = () => { sairDaEdicao(); status(''); mostrar(voltarPara); };
  $('btnAtualizar').onclick = async () => {
    status('Atualizando…', 'atencao');
    try { await carregar(); desenhar(); status('✅ Atualizado.'); } catch (e) { tratarErro(e); }
  };
  $('btnImprimirAgenda').onclick = $('btnImprimirTabela').onclick = () => window.print();
  $('btnGoogle').onclick = () => { $('loginErro').hidden = true; clienteGoogle.requestAccessToken(); };
  $('btnEntrarDeNovo').onclick = () => clienteGoogle.requestAccessToken();
  $('btnSair').onclick = sair;
  $('fundo').onclick = e => { if (e.target === $('fundo')) $('fundo').hidden = true; };
  iniciarGoogle();
}
iniciar();
