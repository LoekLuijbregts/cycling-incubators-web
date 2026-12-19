import DOCS from './docs.js';
import EN from './en.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- taal ---------- */
const LS = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
let lang = LS.get('ci_lang') || ((navigator.language || 'nl').toLowerCase().startsWith('nl') ? 'nl' : 'en');
const tr = s => (lang === 'en' && EN[s]) || s;
const UI = {
  nl: { out: 'Uitloggen', admin: 'Beheer', back: '&larr; Terug naar overzicht', doc: 'Document', klantomgeving: 'Klantomgeving',
    homeH: 'Van eerste gesprek tot <span class="hl">maandrapport</span>', homeLead: 'Vul in wat je weet. Wat je niet weet, laat je leeg. Alles wordt automatisch bewaard en je kunt het later aanpassen.',
    open: 'Open', filled: 'Ingevuld', agreed: 'Akkoord', avail: 'Beschikbaar', saved: 'Opgeslagen', saving: 'Bezig met opslaan...', failed: 'Opslaan mislukt: ',
    demo: 'Demo-modus: alles blijft in je eigen browser. Vul <code>config.js</code> in om met Supabase te werken.',
    copy: 'Kopieer alle antwoorden als tekst', copied: 'Gekopieerd. Plak het in ChatGPT of Claude.',
    voorstelLead: 'Het voorstel staat in twee stappen op papier of in je mail. Hier geef je akkoord.', okLabel: 'Ik ga akkoord met het voorstel en de algemene voorwaarden van Cycling Incubators B.V.',
    naam: 'Naam', giveOk: 'Akkoord geven', okBy: 'Akkoord gegeven door', on: 'op', needOk: 'Vink het vakje aan en vul je naam in.',
    repH: 'Maandrapporten', repLead: 'Elke maand terugkijken: wat is er gebeurd, naar het doel toe. Zie je iets dat niet klopt? Laat het me weten.', noRep: 'Nog geen rapport.',
    newRep: 'Nieuw rapport (alleen beheer)', month: 'Maand', addRep: 'Rapport toevoegen',
    repF: [['voortgang', 'Voortgang naar het doel'], ['resultaten', 'Resultaten'], ['verdiend', 'Verdiend en betaald'], ['top3', 'Top 3 van de maand'], ['volgende', 'Volgende maand']],
    clients: 'Klanten', openEnv: 'Open deze omgeving', newClient: 'Nieuwe klant', add: 'Toevoegen', linkH: 'Gebruiker koppelen aan klant', email: 'E-mail', client: 'Klant', link: 'Koppelen', linked: 'Gekoppeld.',
    sample: 'Voorbeeldklant aanmaken', sampleHint: 'Maakt een klant met voorbeeldantwoorden, om te laten zien.',
    loginH: 'Klantomgeving', loginLead: 'Vul je e-mailadres in. Je krijgt een link om in te loggen.', send: 'Stuur me de link', checkMail: 'Check je mail voor de link.', loginFail: 'Dat lukte niet. Is dit adres uitgenodigd?',
    almostH: 'Bijna klaar', almostP: 'Je account is nog niet aan een klant gekoppeld. Mail Loek.' },
  en: { out: 'Log out', admin: 'Admin', back: '&larr; Back to overview', doc: 'Document', klantomgeving: 'Client portal',
    homeH: 'From first conversation to <span class="hl">monthly report</span>', homeLead: 'Fill in what you know. Leave blank what you don\'t. Everything is saved automatically and you can change it later.',
    open: 'Open', filled: 'Filled in', agreed: 'Agreed', avail: 'Available', saved: 'Saved', saving: 'Saving...', failed: 'Saving failed: ',
    demo: 'Demo mode: everything stays in your own browser. Fill in <code>config.js</code> to use Supabase.',
    copy: 'Copy all answers as text', copied: 'Copied. Paste it into ChatGPT or Claude.',
    voorstelLead: 'The proposal comes in two steps, on paper or by email. Give your agreement here.', okLabel: 'I agree with the proposal and the general terms of Cycling Incubators B.V.',
    naam: 'Name', giveOk: 'Give agreement', okBy: 'Agreement given by', on: 'on', needOk: 'Tick the box and fill in your name.',
    repH: 'Monthly reports', repLead: 'A look back every month: what happened, measured against the goal. See something that is not right? Let me know.', noRep: 'No report yet.',
    newRep: 'New report (admin only)', month: 'Month', addRep: 'Add report',
    repF: [['voortgang', 'Progress towards the goal'], ['resultaten', 'Results'], ['verdiend', 'Earned and paid'], ['top3', 'Top 3 of the month'], ['volgende', 'Next month']],
    clients: 'Clients', openEnv: 'Open this environment', newClient: 'New client', add: 'Add', linkH: 'Link user to client', email: 'Email', client: 'Client', link: 'Link', linked: 'Linked.',
    sample: 'Create sample client', sampleHint: 'Creates a client with sample answers, for showing.',
    loginH: 'Client portal', loginLead: 'Enter your email address. You will get a link to log in.', send: 'Send me the link', checkMail: 'Check your email for the link.', loginFail: 'That did not work. Was this address invited?',
    almostH: 'Almost there', almostP: 'Your account is not linked to a client yet. Email Loek.' },
};
const u = k => UI[lang][k];
const STEPS = [
  { key: 'vragenlijst', nl: ['Vragenlijst', 'Waar staan jullie nu, wat meet je en wat kost wachten?'], en: ['Questionnaire', 'Where are you now, what do you measure and what does waiting cost?'] },
  { key: 'brief', nl: ['Opdrachtbrief', 'Wat willen jullie bereiken, en na hoeveel dagen?'], en: ['Project brief', 'What do you want to achieve, and after how many days?'] },
  { key: 'voorstel', nl: ['Voorstel en akkoord', 'Akkoord geven op het voorstel.'], en: ['Proposal and agreement', 'Give your agreement on the proposal.'] },
  { key: 'onboarding', nl: ['Startlijst', 'De eerste stappen, in vaste volgorde.'], en: ['Start checklist', 'The first steps, in a fixed order.'] },
  { key: 'toegang', nl: ['Toegangslijst', 'Welke kanalen, en met welke rechten.'], en: ['Access list', 'Which channels, and with which permissions.'] },
  { key: 'contentplan', nl: ['Contentplan', 'Wat we maken, waar en wanneer.'], en: ['Content plan', 'What we make, where and when.'] },
  { key: 'rapporten', nl: ['Maandrapporten', 'Elke maand terugkijken naar het doel.'], en: ['Monthly reports', 'A look back at the goal every month.'] },
];
const stepOf = k => STEPS.find(s => s.key === k)[lang];

/* ---------- opslag: Supabase, of demo-modus in de browser ---------- */
let sb = null;
const L = { get: k => { try { return JSON.parse(localStorage.getItem('ci_' + k)) } catch { return null } },
            set: (k, v) => { try { localStorage.setItem('ci_' + k, JSON.stringify(v)) } catch {} } };

const store = DEMO ? {
  async user() { return { email: 'demo@cyclingincubators.com' }; },
  async profile() { return { email: 'demo@cyclingincubators.com', is_admin: true, client_id: 'demo' }; },
  async login() {}, async logout() {},
  async clients() { return [{ id: 'demo', name: 'Demo' }, ...(L.get('clients') || [])]; },
  async addClient(name) { const c = L.get('clients') || [], id = 'c' + Date.now(); c.push({ id, name }); L.set('clients', c); return id; },
  async getResp(c, d) { return (L.get('resp') || {})[c + '/' + d] || {}; },
  async saveResp(c, d, data) { const r = L.get('resp') || {}; r[c + '/' + d] = data; L.set('resp', r); },
  async allResp(c) { const r = L.get('resp') || {}, o = {}; for (const k in r) if (k.startsWith(c + '/')) o[k.split('/')[1]] = r[k]; return o; },
  async getApproval(c, d) { return (L.get('appr') || {})[c + '/' + d] || null; },
  async approve(c, d, naam) { const a = L.get('appr') || {}; a[c + '/' + d] = { naam, approved_at: new Date().toISOString() }; L.set('appr', a); },
  async reports(c) { return (L.get('reports') || []).filter(r => r.client_id === c); },
  async addReport(c, maand, data) { const r = L.get('reports') || []; r.unshift({ client_id: c, maand, data, created_at: new Date().toISOString() }); L.set('reports', r); },
  async linkUser() { throw new Error('Needs Supabase.'); },
} : {
  async user() { const { data } = await sb.auth.getUser(); return data.user; },
  async profile(userId) {
    const { data, error } = await sb.from('profiles').select('email,is_admin,client_id').eq('id', userId).single();
    if (error) throw error;
    return data;
  },
  async login(email) {
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
  },
  async logout() { await sb.auth.signOut(); },
  async clients() { const { data } = await sb.from('clients').select('id,name').order('name'); return data || []; },
  async addClient(name) { const { data, error } = await sb.from('clients').insert({ name }).select('id').single(); if (error) throw error; return data.id; },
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
    if (error) throw error; if (!data?.length) throw new Error('No user with that email. Invite them in Supabase first.');
  },
};

/* ---------- staat en kader ---------- */
const S = { profile: null, client: null, clientName: '', loadError: false };
const shell = (inner, back) => `
<header><a href="#/"><img src="logo.png" alt="Cycling Incubators"></a>
<nav>${S.clientName ? `<span>${esc(S.clientName)}</span>` : ''}${S.profile?.is_admin ? `<a href="#/admin">${u('admin')}</a>` : ''}
<span class="lang"><a href="#" data-l="nl" class="${lang === 'nl' ? 'on' : ''}">NL</a> | <a href="#" data-l="en" class="${lang === 'en' ? 'on' : ''}">EN</a></span>
${S.profile ? `<a href="#" id="out">${u('out')}</a>` : ''}</nav></header>
<main>${DEMO ? `<div class="banner">${u('demo')}</div>` : ''}
${back ? `<p><a href="#/">${u('back')}</a></p>` : ''}${inner}</main>`;
const bind = () => {
  const o = document.getElementById('out'); if (o) o.onclick = async e => { e.preventDefault(); await store.logout(); location.hash = ''; location.reload(); };
  document.querySelectorAll('[data-l]').forEach(a => a.onclick = e => { e.preventDefault(); lang = a.dataset.l; LS.set('ci_lang', lang); document.documentElement.lang = lang; route(); });
};

/* ---------- formulier-opbouw uit docs.js ---------- */
function field(i, f, data) {
  const v = k => esc(data[k] ?? ''), c = k => data[k] ? 'checked' : '';
  let h = `<div class="card q"><h3><span class="n">${String(i + 1).padStart(2, '0')}</span>${esc(tr(f.title))}</h3><div class="hint">${esc(tr(f.hint))}</div>`;
  f.rows.forEach((r, j) => h += `<div class="row"><label>${esc(tr(r))}</label><input type="text" data-k="f${i}.r${j}" value="${v(`f${i}.r${j}`)}"></div>`);
  if (f.checks.length) h += `<div class="chk">${f.checks.map((x, j) => `<label><input type="checkbox" data-k="f${i}.c${j}" ${c(`f${i}.c${j}`)}> ${esc(tr(x))}</label>`).join('')}</div>`;
  f.tables.forEach((t, a) => {
    h += `<table><tr>${t.heads.map(x => `<th>${esc(tr(x))}</th>`).join('')}</tr>`;
    t.rows.forEach((r, b) => { h += `<tr><td>${esc(tr(r))}</td>${t.heads.slice(1).map((_, k) => `<td><input type="text" data-k="f${i}.t${a}.${b}.${k}" value="${v(`f${i}.t${a}.${b}.${k}`)}"></td>`).join('')}</tr>`; });
    h += '</table>';
  });
  for (let k = 0; k < Math.max(f.long, (!f.rows.length && !f.checks.length && !f.tables.length) ? 1 : 0); k++)
    h += `<textarea data-k="f${i}.l${k}">${v(`f${i}.l${k}`)}</textarea>`;
  return h + '</div>';
}
const STATUS = ['', 'Gevraagd', 'Binnen'], STATUS_EN = { Gevraagd: 'Requested', Binnen: 'Received' };
function checklist(key, doc, data) {
  const isT = key === 'toegang';
  const heads = isT ? doc.heads : ['#', doc.heads[1], doc.heads[2], doc.heads[3]];
  let h = `<table><tr>${heads.map(x => `<th>${esc(tr(x))}</th>`).join('')}</tr>`;
  doc.rows.forEach((r, i) => {
    const ok = `<input type="checkbox" data-k="r${i}.ok" ${data[`r${i}.ok`] ? 'checked' : ''}>`, opm = `<input type="text" data-k="r${i}.opm" value="${esc(data[`r${i}.opm`] ?? '')}">`;
    if (isT) h += `<tr><td>${esc(tr(r))}</td><td>${ok}</td><td><input type="text" data-k="r${i}.rechten" value="${esc(data[`r${i}.rechten`] ?? '')}"></td>
      <td><select data-k="r${i}.status">${STATUS.map(o => `<option value="${o}" ${data[`r${i}.status`] === o ? 'selected' : ''}>${lang === 'en' ? (STATUS_EN[o] || o) : o}</option>`).join('')}</select></td><td>${opm}</td></tr>`;
    else h += `<tr><td>${String(i + 1).padStart(2, '0')}</td><td>${esc(tr(r[0]))}${r[1] ? ` <small style="color:var(--soft)">${esc(tr(r[1]))}</small>` : ''}</td><td>${ok}</td><td>${opm}</td></tr>`;
  });
  return h + '</table>';
}
function wireAutosave(client, key, data) {
  const badge = document.createElement('div'); badge.className = 'saved'; badge.textContent = u('saved'); document.body.appendChild(badge);
  let t;
  document.querySelectorAll('[data-k]').forEach(el => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
    data[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
    badge.textContent = u('saving'); clearTimeout(t);
    t = setTimeout(async () => { try { await store.saveResp(client, key, data); badge.textContent = u('saved'); } catch (e) { badge.textContent = u('failed') + e.message; } }, 700);
  }));
  window.addEventListener('hashchange', () => badge.remove(), { once: true });
}

/* ---------- alle antwoorden als tekst (voor beheer) ---------- */
function asText(resp, name) {
  let out = `Klant: ${name}\n`;
  for (const key of ['vragenlijst', 'brief', 'contentplan']) {
    const doc = DOCS[key], d = resp[key] || {}; let part = '';
    doc.fields.forEach((f, i) => {
      const lines = [];
      f.rows.forEach((r, j) => { if (d[`f${i}.r${j}`]) lines.push(`${r}: ${d[`f${i}.r${j}`]}`); });
      const ch = f.checks.filter((_, j) => d[`f${i}.c${j}`]); if (ch.length) lines.push(`Aangevinkt: ${ch.join(', ')}`);
      f.tables.forEach((t, a) => t.rows.forEach((r, b) => { const cells = t.heads.slice(1).map((hd, k) => d[`f${i}.t${a}.${b}.${k}`] ? `${hd}: ${d[`f${i}.t${a}.${b}.${k}`]}` : '').filter(Boolean); if (cells.length) lines.push(`${r} - ${cells.join('; ')}`); }));
      for (let k = 0; k < Math.max(f.long, 1); k++) if (d[`f${i}.l${k}`]) lines.push(d[`f${i}.l${k}`]);
      if (lines.length) part += `\n${i + 1}. ${f.title}\n${lines.join('\n')}\n`;
    });
    if (part) out += `\n=== ${key.toUpperCase()} ===${part}`;
  }
  return out;
}

/* ---------- pagina's ---------- */
async function viewHome() {
  const [resp, appr, reps] = await Promise.all([store.allResp(S.client), store.getApproval(S.client, 'voorstel'), store.reports(S.client)]);
  const done = k => k === 'voorstel' ? !!appr : k === 'rapporten' ? reps.length > 0 : Object.values(resp[k] || {}).some(v => v && v !== '');
  $app.innerHTML = shell(`<div class="label">${u('klantomgeving')}</div><h1>${u('homeH')}</h1><p class="lead">${u('homeLead')}</p>
  <div class="steps">${STEPS.map((s, i) => `<a class="step" href="#/${s.key}"><span><b>${String(i + 1).padStart(2, '0')} &nbsp;${s[lang][0]}</b><small>${s[lang][1]}</small></span><span class="pill ${done(s.key) ? 'ok' : ''}">${done(s.key) ? (s.key === 'voorstel' ? u('agreed') : s.key === 'rapporten' ? u('avail') : u('filled')) : u('open')}</span></a>`).join('')}</div>
  ${S.profile.is_admin ? `<p style="margin-top:24px"><button class="ghost" id="cp">${u('copy')}</button> <span class="hint" id="cpm"></span></p>` : ''}`);
  bind();
  const cp = document.getElementById('cp');
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(asText(resp, S.clientName)); document.getElementById('cpm').textContent = u('copied'); } catch (e) { document.getElementById('cpm').textContent = e.message; } };
}
async function viewDoc(key) {
  const doc = DOCS[key], data = await store.getResp(S.client, key), meta = stepOf(key);
  const body = doc.fields ? doc.fields.map((f, i) => field(i, f, data)).join('') : `<div class="card">${checklist(key, doc, data)}</div>`;
  $app.innerHTML = shell(`<div class="label">${u('doc')}</div><h1>${meta[0]}</h1><p class="lead">${meta[1]}</p>${body}`, true);
  bind(); wireAutosave(S.client, key, data);
}
async function viewVoorstel() {
  const a = await store.getApproval(S.client, 'voorstel'), meta = stepOf('voorstel');
  $app.innerHTML = shell(`<div class="label">${u('doc')}</div><h1>${meta[0]}</h1><p class="lead">${u('voorstelLead')}</p>
  <div class="card">${a ? `<b>${u('okBy')} ${esc(a.naam)}</b><div class="hint">${u('on')} ${new Date(a.approved_at).toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB')}</div>` :
  `<label class="chk"><input type="checkbox" id="ok"> ${u('okLabel')}</label>
  <div class="row"><label>${u('naam')}</label><input type="text" id="naam"></div><button id="go">${u('giveOk')}</button><div class="hint" id="msg"></div>`}</div>`, true);
  bind();
  const go = document.getElementById('go');
  if (go) go.onclick = async () => {
    const n = document.getElementById('naam').value.trim();
    if (!document.getElementById('ok').checked || !n) return document.getElementById('msg').textContent = u('needOk');
    try { await store.approve(S.client, 'voorstel', n); viewVoorstel(); } catch (e) { document.getElementById('msg').textContent = e.message; }
  };
}
async function viewRapporten() {
  const reps = await store.reports(S.client), F = u('repF');
  $app.innerHTML = shell(`<div class="label">${u('doc')}</div><h1>${u('repH')}</h1><p class="lead">${u('repLead')}</p>
  ${reps.map(r => `<div class="card"><h2>${esc(r.maand)}</h2>${F.map(([k, t]) => r.data[k] ? `<div class="label">${t}</div><p style="white-space:pre-wrap;margin-top:0">${esc(r.data[k])}</p>` : '').join('')}</div>`).join('') || `<div class="card">${u('noRep')}</div>`}
  ${S.profile.is_admin ? `<div class="card"><h2>${u('newRep')}</h2><div class="row"><label>${u('month')}</label><input type="text" id="m" placeholder="November 2026"></div>
  ${F.map(([k, t]) => `<div class="hint">${t}</div><textarea data-r="${k}"></textarea>`).join('')}<button id="add">${u('addRep')}</button></div>` : ''}`, true);
  bind();
  const add = document.getElementById('add');
  if (add) add.onclick = async () => {
    const d = {}; document.querySelectorAll('[data-r]').forEach(e => d[e.dataset.r] = e.value);
    const m = document.getElementById('m').value.trim(); if (!m) return;
    await store.addReport(S.client, m, d); viewRapporten();
  };
}
const SAMPLE = { vragenlijst: { 'f0.r0': 'Voorbeeld Regio', 'f0.r1': 'voorbeeld.nl', 'f0.r2': 'Brabant', 'f0.c1': true,
    'f1.l0': 'Een regio met veel routes en te weinig bezoekers die blijven slapen.', 'f3.l0': 'Meer overnachtingen buiten het hoogseizoen.', 'f4.c0': true, 'f4.c2': true, 'f5.c0': true, 'f5.c1': true, 'f5.c5': true },
  brief: { 'f0.l0': 'Een route langs lokaal erfgoed laten zien aan fietsers uit het buitenland.', 'f3.r0': 'Eerste vermeldingen in de vakpers', 'f3.r1': 'Duidelijk meer routekliks', 'f3.r2': 'Meer overnachtingen buiten het seizoen' } };
async function viewAdmin() {
  const cl = await store.clients();
  $app.innerHTML = shell(`<div class="label">${u('admin')}</div><h1>${u('clients')}</h1>
  <div class="steps">${cl.map(c => `<a class="step" href="#/" data-c="${c.id}" data-n="${esc(c.name)}"><span><b>${esc(c.name)}</b><small>${u('openEnv')}</small></span><span class="pill">${u('open')}</span></a>`).join('')}</div>
  <div class="card" style="margin-top:20px"><h2>${u('newClient')}</h2><div class="row"><label>${u('naam')}</label><input type="text" id="cn"></div><button id="ac">${u('add')}</button> <button class="ghost" id="sm">${u('sample')}</button><div class="hint">${u('sampleHint')}</div></div>
  <div class="card"><h2>${u('linkH')}</h2><div class="row"><label>${u('email')}</label><input type="email" id="ue"></div>
  <div class="row"><label>${u('client')}</label><select id="us">${cl.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div><button id="lk">${u('link')}</button><div class="hint" id="am"></div></div>`, true);
  bind();
  document.querySelectorAll('[data-c]').forEach(a => a.onclick = () => { S.client = a.dataset.c; S.clientName = a.dataset.n; });
  document.getElementById('ac').onclick = async () => { const n = document.getElementById('cn').value.trim(); if (n) { await store.addClient(n); viewAdmin(); } };
  document.getElementById('sm').onclick = async () => { const id = await store.addClient('Voorbeeld - Demo BV'); for (const k in SAMPLE) await store.saveResp(id, k, SAMPLE[k]); viewAdmin(); };
  document.getElementById('lk').onclick = async () => { try { await store.linkUser(document.getElementById('ue').value.trim(), document.getElementById('us').value); document.getElementById('am').textContent = u('linked'); } catch (e) { document.getElementById('am').textContent = e.message; } };
}
function viewLogin() {
  $app.innerHTML = shell(`<div class="center"><img src="logo.png" alt="Cycling Incubators" style="height:60px"><h1 style="font-size:24px">${u('loginH')}</h1><p class="lead">${u('loginLead')}</p>
  <input type="email" id="e" placeholder="name@company.com"><button id="go" style="width:100%">${u('send')}</button><p class="hint" id="m"></p></div>`);
  document.querySelector('header').style.display = 'flex'; document.querySelector('main').style.paddingTop = '0';
  bind();
  const go = document.getElementById('go');
  const cooldownKey = 'ci_login_retry_after';
  const checkMail = () => lang === 'nl' ? 'Check je mail en gebruik alleen de nieuwste inloglink.' : 'Check your email and use only the newest sign-in link.';
  const updateCooldown = () => {
    const remaining = Number(LS.get(cooldownKey) || 0) - Date.now();
    go.disabled = remaining > 0;
    if (remaining > 0) setTimeout(() => { if (go.isConnected) updateCooldown(); }, remaining);
  };
  updateCooldown();
  go.onclick = async () => {
    const m = document.getElementById('m');
    if (Number(LS.get(cooldownKey) || 0) > Date.now()) { m.textContent = checkMail(); return updateCooldown(); }
    go.disabled = true;
    try {
      await store.login(document.getElementById('e').value.trim());
      LS.set(cooldownKey, String(Date.now() + 60000));
      m.textContent = checkMail();
    } catch (e) {
      if (e.status === 429) {
        LS.set(cooldownKey, String(Date.now() + 60000));
        m.textContent = lang === 'nl' ? 'Er zijn te snel meerdere links aangevraagd. Wacht enkele minuten en gebruik de nieuwste e-mail.' : 'Too many links were requested. Wait a few minutes and use the newest email.';
      } else m.textContent = u('loginFail');
    } finally { updateCooldown(); }
  };
}

function viewLoadError() {
  const heading = lang === 'nl' ? 'Je account kon niet worden geladen' : 'Your account could not be loaded';
  const message = lang === 'nl' ? 'Er ging iets mis bij het ophalen van je profiel. Vraag geen nieuwe inloglink aan. Probeer opnieuw; blijft dit gebeuren, neem dan contact op met Loek.' : 'Something went wrong while loading your profile. Do not request another sign-in link. Try again, or contact Loek if the problem persists.';
  const retry = lang === 'nl' ? 'Opnieuw proberen' : 'Try again';
  $app.innerHTML = shell(`<div class="center"><h1>${heading}</h1><p class="lead" role="alert">${message}</p><button id="retry">${retry}</button></div>`);
  bind();
  document.getElementById('retry').onclick = () => refreshIdentity();
}

async function refreshIdentity() {
  try {
    const us = await store.user();
    S.profile = us ? await store.profile(us.id) : null;
    S.client = S.profile?.client_id || null;
    S.clientName = S.client ? (await store.clients()).find(c => c.id === S.client)?.name || '' : '';
    S.loadError = false;
  } catch {
    S.profile = null;
    S.client = null;
    S.clientName = '';
    S.loadError = true;
  }
  return route();
}

/* ---------- start ---------- */
async function route() {
  document.documentElement.lang = lang;
  if (S.loadError) return viewLoadError();
  if (!S.profile) return viewLogin();
  const k = (location.hash.replace(/^#\/?/, '') || '');
  if ((k === 'admin' || !S.client) && S.profile.is_admin) return viewAdmin();
  if (!S.client) { $app.innerHTML = shell(`<h1>${u('almostH')}</h1><p class="lead">${u('almostP')}</p>`); return bind(); }
  if (k === 'voorstel') return viewVoorstel();
  if (k === 'rapporten') return viewRapporten();
  if (DOCS[k]) return viewDoc(k);
  return viewHome();
}
(async function init() {
  if (!DEMO) {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/+esm');
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && !S.profile)) setTimeout(() => refreshIdentity(), 0);
    });
  }
  window.addEventListener('hashchange', route);
  await refreshIdentity();
})();
