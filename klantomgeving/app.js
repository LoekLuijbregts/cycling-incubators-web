import DOCS from './docs.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- opslag: Supabase, of demo-modus in de browser ---------- */
let sb = null;
const L = { get: k => { try { return JSON.parse(localStorage.getItem('ci_' + k)) } catch { return null } },
            set: (k, v) => { try { localStorage.setItem('ci_' + k, JSON.stringify(v)) } catch {} } };

const store = DEMO ? {
  async user() { return { email: 'demo@cyclingincubators.com' }; },
  async profile() { return { email: 'demo@cyclingincubators.com', is_admin: true, client_id: 'demo' }; },
  async login() {}, async logout() {},
  async clients() { return [{ id: 'demo', name: 'Demo klant' }, ...(L.get('clients') || [])]; },
  async addClient(name) { const c = L.get('clients') || []; c.push({ id: 'c' + Date.now(), name }); L.set('clients', c); },
  async getResp(c, d) { return (L.get('resp') || {})[c + '/' + d] || {}; },
  async saveResp(c, d, data) { const r = L.get('resp') || {}; r[c + '/' + d] = data; L.set('resp', r); },
  async allResp(c) { const r = L.get('resp') || {}, o = {}; for (const k in r) if (k.startsWith(c + '/')) o[k.split('/')[1]] = r[k]; return o; },
  async getApproval(c, d) { return (L.get('appr') || {})[c + '/' + d] || null; },
  async approve(c, d, naam) { const a = L.get('appr') || {}; a[c + '/' + d] = { naam, approved_at: new Date().toISOString() }; L.set('appr', a); },
  async reports(c) { return (L.get('reports') || []).filter(r => r.client_id === c); },
  async addReport(c, maand, data) { const r = L.get('reports') || []; r.unshift({ client_id: c, maand, data, created_at: new Date().toISOString() }); L.set('reports', r); },
  async linkUser() { throw new Error('Gebruikers koppelen kan pas met Supabase.'); },
} : {
  async user() { const { data } = await sb.auth.getUser(); return data.user; },
  async profile() {
    const { data } = await sb.from('profiles').select('email,is_admin,client_id').single(); return data;
  },
  async login(email) {
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
  },
  async logout() { await sb.auth.signOut(); },
  async clients() { const { data } = await sb.from('clients').select('id,name').order('name'); return data || []; },
  async addClient(name) { const { error } = await sb.from('clients').insert({ name }); if (error) throw error; },
  async getResp(c, d) { const { data } = await sb.from('responses').select('data').eq('client_id', c).eq('doc_key', d).maybeSingle(); return data?.data || {}; },
  async saveResp(c, d, data) {
    const { error } = await sb.from('responses').upsert({ client_id: c, doc_key: d, data, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async allResp(c) { const { data } = await sb.from('responses').select('doc_key,data').eq('client_id', c); const o = {}; (data || []).forEach(r => o[r.doc_key] = r.data); return o; },
  async getApproval(c, d) { const { data } = await sb.from('approvals').select('naam,approved_at').eq('client_id', c).eq('doc_key', d).maybeSingle(); return data; },
  async approve(c, d, naam) { const { error } = await sb.from('approvals').insert({ client_id: c, doc_key: d, naam }); if (error) throw error; },
  async reports(c) { const { data } = await sb.from('reports').select('*').eq('client_id', c).order('created_at', { ascending: false }); return data || []; },
  async addReport(c, maand, data) { const { error } = await sb.from('reports').insert({ client_id: c, maand, data }); if (error) throw error; },
  async linkUser(email, client_id) {
    const { data, error } = await sb.from('profiles').update({ client_id }).eq('email', email).select();
    if (error) throw error; if (!data?.length) throw new Error('Geen gebruiker met dat e-mailadres. Nodig eerst uit in Supabase.');
  },
};

/* ---------- staat ---------- */
const S = { profile: null, client: null, clientName: '' };
const STEPS = [
  { key: 'vragenlijst', title: 'Vragenlijst', sub: 'Waar staan jullie nu, wat meet je en wat kost wachten?' },
  { key: 'brief', title: 'Opdrachtbrief', sub: 'Wat willen jullie bereiken, en na hoeveel dagen?' },
  { key: 'voorstel', title: 'Voorstel en akkoord', sub: 'Akkoord geven op het voorstel.' },
  { key: 'onboarding', title: 'Startlijst', sub: 'De eerste stappen, in vaste volgorde.' },
  { key: 'toegang', title: 'Toegangslijst', sub: 'Welke kanalen, en met welke rechten.' },
  { key: 'contentplan', title: 'Contentplan', sub: 'Wat we maken, waar en wanneer.' },
  { key: 'rapporten', title: 'Maandrapporten', sub: 'Elke maand terugkijken naar het doel.' },
];
const shell = (inner, back) => `
<header><a href="#/"><img src="logo.png" alt="Cycling Incubators"></a>
<nav>${S.clientName ? `<span>${esc(S.clientName)}</span>` : ''}${S.profile?.is_admin ? '<a href="#/admin">Beheer</a>' : ''}<a href="#" id="out">Uitloggen</a></nav></header>
<main>${DEMO ? '<div class="banner">Demo-modus: alles blijft in je eigen browser. Vul <code>config.js</code> in om met Supabase te werken.</div>' : ''}
${back ? '<p><a href="#/">&larr; Terug naar overzicht</a></p>' : ''}${inner}</main>`;
const bindOut = () => { const o = document.getElementById('out'); if (o) o.onclick = async e => { e.preventDefault(); await store.logout(); location.hash = ''; location.reload(); }; };

/* ---------- formulier-opbouw uit docs.js ---------- */
function field(doc, i, f, data) {
  const v = k => esc(data[k] ?? '');
  const c = k => data[k] ? 'checked' : '';
  let h = `<div class="card q"><h3><span class="n">${String(i + 1).padStart(2, '0')}</span>${esc(f.title)}</h3><div class="hint">${esc(f.hint)}</div>`;
  f.rows.forEach((r, j) => h += `<div class="row"><label>${esc(r)}</label><input type="text" data-k="f${i}.r${j}" value="${v(`f${i}.r${j}`)}"></div>`);
  if (f.checks.length) h += `<div class="chk">${f.checks.map((x, j) => `<label><input type="checkbox" data-k="f${i}.c${j}" ${c(`f${i}.c${j}`)}> ${esc(x)}</label>`).join('')}</div>`;
  f.tables.forEach((t, a) => {
    h += `<table><tr>${t.heads.map(x => `<th>${esc(x)}</th>`).join('')}</tr>`;
    t.rows.forEach((r, b) => { h += `<tr><td>${esc(r)}</td>${t.heads.slice(1).map((_, k) => `<td><input type="text" data-k="f${i}.t${a}.${b}.${k}" value="${v(`f${i}.t${a}.${b}.${k}`)}"></td>`).join('')}</tr>`; });
    h += '</table>';
  });
  for (let k = 0; k < Math.max(f.long, (!f.rows.length && !f.checks.length && !f.tables.length) ? 1 : 0); k++)
    h += `<textarea data-k="f${i}.l${k}">${v(`f${i}.l${k}`)}</textarea>`;
  return h + '</div>';
}
function checklist(doc, data) {
  const isT = doc.heads[0] === 'Platform', heads = isT ? doc.heads.filter(x => x !== 'Wat is nodig') : doc.heads;
  let h = `<table><tr>${heads.map(x => `<th>${esc(x)}</th>`).join('')}</tr>`;
  doc.rows.forEach((r, i) => {
    h += `<tr><td>${esc(r)}</td>`;
    if (isT) {
      h += `<td><input type="checkbox" data-k="r${i}.ok" ${data[`r${i}.ok`] ? 'checked' : ''}></td>
      <td><input type="text" data-k="r${i}.rechten" value="${esc(data[`r${i}.rechten`] ?? '')}"></td>
      <td><select data-k="r${i}.status">${['', 'Gevraagd', 'Binnen'].map(o => `<option ${data[`r${i}.status`] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></td>
      <td><input type="text" data-k="r${i}.opm" value="${esc(data[`r${i}.opm`] ?? '')}"></td>`;
    } else h += `<td><input type="checkbox" data-k="r${i}.ok" ${data[`r${i}.ok`] ? 'checked' : ''}></td><td><input type="text" data-k="r${i}.opm" value="${esc(data[`r${i}.opm`] ?? '')}"></td>`;
    h += '</tr>';
  });
  return h + '</table>';
}
function wireAutosave(client, key, data) {
  const badge = document.createElement('div'); badge.className = 'saved'; badge.textContent = 'Opgeslagen'; document.body.appendChild(badge);
  let t;
  document.querySelectorAll('[data-k]').forEach(el => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
    data[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
    badge.textContent = 'Bezig met opslaan...'; clearTimeout(t);
    t = setTimeout(async () => { try { await store.saveResp(client, key, data); badge.textContent = 'Opgeslagen'; } catch (e) { badge.textContent = 'Opslaan mislukt: ' + e.message; } }, 700);
  }));
  window.addEventListener('hashchange', () => badge.remove(), { once: true });
}

/* ---------- pagina's ---------- */
async function viewHome() {
  const [resp, appr, reps] = await Promise.all([store.allResp(S.client), store.getApproval(S.client, 'voorstel'), store.reports(S.client)]);
  const done = k => k === 'voorstel' ? !!appr : k === 'rapporten' ? reps.length > 0 : Object.values(resp[k] || {}).some(v => v && v !== '');
  $app.innerHTML = shell(`<div class="label">Klantomgeving</div><h1>Van eerste gesprek tot <span class="hl">maandrapport</span></h1>
  <p class="lead">Vul in wat je weet. Wat je niet weet, laat je leeg. Alles wordt automatisch bewaard en je kunt het later aanpassen.</p>
  <div class="steps">${STEPS.map((s, i) => `<a class="step" href="#/${s.key}"><span><b>${String(i + 1).padStart(2, '0')} &nbsp;${s.title}</b><small>${s.sub}</small></span><span class="pill ${done(s.key) ? 'ok' : ''}">${done(s.key) ? (s.key === 'voorstel' ? 'Akkoord' : s.key === 'rapporten' ? 'Beschikbaar' : 'Ingevuld') : 'Open'}</span></a>`).join('')}</div>`);
  bindOut();
}
async function viewDoc(key) {
  const doc = DOCS[key], data = await store.getResp(S.client, key), meta = STEPS.find(s => s.key === key);
  const body = doc.fields ? doc.fields.map((f, i) => field(key, i, f, data)).join('') : `<div class="card">${checklist(doc, data)}</div>`;
  $app.innerHTML = shell(`<div class="label">Document</div><h1>${meta.title}</h1><p class="lead">${meta.sub}</p>${body}`, true);
  bindOut(); wireAutosave(S.client, key, data);
}
async function viewVoorstel() {
  const a = await store.getApproval(S.client, 'voorstel');
  $app.innerHTML = shell(`<div class="label">Document</div><h1>Voorstel en akkoord</h1>
  <p class="lead">Het voorstel staat in twee stappen op papier of in je mail. Hier geef je akkoord.</p>
  <div class="card">${a ? `<b>Akkoord gegeven door ${esc(a.naam)}</b><div class="hint">op ${new Date(a.approved_at).toLocaleDateString('nl-NL')}</div>` :
  `<label class="chk"><input type="checkbox" id="ok"> Ik ga akkoord met het voorstel en de algemene voorwaarden van Cycling Incubators B.V.</label>
  <div class="row"><label>Naam</label><input type="text" id="naam"></div><button id="go">Akkoord geven</button><div class="hint" id="msg"></div>`}</div>`, true);
  bindOut();
  const go = document.getElementById('go');
  if (go) go.onclick = async () => {
    const n = document.getElementById('naam').value.trim();
    if (!document.getElementById('ok').checked || !n) return document.getElementById('msg').textContent = 'Vink het vakje aan en vul je naam in.';
    try { await store.approve(S.client, 'voorstel', n); viewVoorstel(); } catch (e) { document.getElementById('msg').textContent = e.message; }
  };
}
async function viewRapporten() {
  const reps = await store.reports(S.client);
  const adm = S.profile.is_admin;
  const F = [['voortgang', 'Voortgang naar het doel'], ['resultaten', 'Resultaten'], ['verdiend', 'Verdiend en betaald'], ['top3', 'Top 3 van de maand'], ['volgende', 'Volgende maand']];
  $app.innerHTML = shell(`<div class="label">Document</div><h1>Maandrapporten</h1><p class="lead">Elke maand terugkijken: wat is er gebeurd, naar het doel toe. Zie je iets dat niet klopt? Laat het me weten.</p>
  ${reps.map(r => `<div class="card"><h2>${esc(r.maand)}</h2>${F.map(([k, t]) => r.data[k] ? `<div class="label">${t}</div><p style="white-space:pre-wrap;margin-top:0">${esc(r.data[k])}</p>` : '').join('')}</div>`).join('') || '<div class="card">Nog geen rapport.</div>'}
  ${adm ? `<div class="card"><h2>Nieuw rapport (alleen beheer)</h2><div class="row"><label>Maand</label><input type="text" id="m" placeholder="November 2026"></div>
  ${F.map(([k, t]) => `<div class="hint">${t}</div><textarea data-r="${k}"></textarea>`).join('')}<button id="add">Rapport toevoegen</button></div>` : ''}`, true);
  bindOut();
  const add = document.getElementById('add');
  if (add) add.onclick = async () => {
    const d = {}; document.querySelectorAll('[data-r]').forEach(e => d[e.dataset.r] = e.value);
    const m = document.getElementById('m').value.trim(); if (!m) return;
    await store.addReport(S.client, m, d); viewRapporten();
  };
}
async function viewAdmin() {
  const cl = await store.clients();
  $app.innerHTML = shell(`<div class="label">Beheer</div><h1>Klanten</h1>
  <div class="steps">${cl.map(c => `<a class="step" href="#/" data-c="${c.id}" data-n="${esc(c.name)}"><span><b>${esc(c.name)}</b><small>Open deze omgeving</small></span><span class="pill">Open</span></a>`).join('')}</div>
  <div class="card" style="margin-top:20px"><h2>Nieuwe klant</h2><div class="row"><label>Naam</label><input type="text" id="cn"></div><button id="ac">Toevoegen</button></div>
  <div class="card"><h2>Gebruiker koppelen aan klant</h2><div class="row"><label>E-mail</label><input type="email" id="ue"></div>
  <div class="row"><label>Klant</label><select id="us">${cl.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div><button id="lk">Koppelen</button><div class="hint" id="am"></div></div>`, true);
  bindOut();
  document.querySelectorAll('[data-c]').forEach(a => a.onclick = () => { S.client = a.dataset.c; S.clientName = a.dataset.n; });
  document.getElementById('ac').onclick = async () => { const n = document.getElementById('cn').value.trim(); if (n) { await store.addClient(n); viewAdmin(); } };
  document.getElementById('lk').onclick = async () => { try { await store.linkUser(document.getElementById('ue').value.trim(), document.getElementById('us').value); document.getElementById('am').textContent = 'Gekoppeld.'; } catch (e) { document.getElementById('am').textContent = e.message; } };
}
function viewLogin() {
  $app.innerHTML = `<div class="center"><img src="logo.png" alt="Cycling Incubators"><h1 style="font-size:24px">Klantomgeving</h1><p class="lead">Vul je e-mailadres in. Je krijgt een link om in te loggen.</p>
  <input type="email" id="e" placeholder="naam@bedrijf.nl"><button id="go" style="width:100%">Stuur me de link</button><p class="hint" id="m"></p></div>`;
  document.getElementById('go').onclick = async () => {
    const m = document.getElementById('m');
    try { await store.login(document.getElementById('e').value.trim()); m.textContent = 'Check je mail voor de link.'; } catch (e) { m.textContent = 'Dat lukte niet. Is dit adres uitgenodigd?'; }
  };
}

/* ---------- start ---------- */
async function route() {
  const k = (location.hash.replace(/^#\/?/, '') || '');
  if (k === 'admin' && S.profile.is_admin) return viewAdmin();
  if (!S.client) { $app.innerHTML = shell('<h1>Bijna klaar</h1><p class="lead">Je account is nog niet aan een klant gekoppeld. Mail Loek.</p>'); return bindOut(); }
  if (k === 'voorstel') return viewVoorstel();
  if (k === 'rapporten') return viewRapporten();
  if (DOCS[k]) return viewDoc(k);
  return viewHome();
}
(async function init() {
  if (!DEMO) {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  const u = await store.user();
  if (!u) return viewLogin();
  S.profile = await store.profile();
  S.client = S.profile?.client_id || null;
  if (S.client) S.clientName = (await store.clients()).find(c => c.id === S.client)?.name || '';
  window.addEventListener('hashchange', route); route();
})();
