import { OFFER_FIELDS, workspaceFrom, offerText, outreachText, reviewPatch, DEMO_RESPONSES } from './workspace.mjs';
import { readProfiles, profileResponses } from './demo-profiles.mjs';
import DOCS from './docs.js';
import EN from './en.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const DEMO = document.body?.dataset.portalDemo === 'true' || (!SUPABASE_URL || !SUPABASE_ANON_KEY);
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- taal ---------- */
const LS = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
let lang = LS.get('ci_lang') || (DEMO || (navigator.language || 'nl').toLowerCase().startsWith('nl') ? 'nl' : 'en');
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
const L = { get: k => { try { return JSON.parse(localStorage.getItem('ci_workspace_demo_v2_' + k)) } catch { return null } },
            set: (k, v) => { try { localStorage.setItem('ci_workspace_demo_v2_' + k, JSON.stringify(v)) } catch {} } };
const caseProfiles = () => DEMO ? L.get('caseProfiles') || [] : [];
const selectedDemo = () => caseProfiles().some(p => p.id === L.get('selected')) ? L.get('selected') : 'demo';
const currentCase = () => DEMO ? caseProfiles().find(p => p.id === S.client) : null;

const store = DEMO ? {
  async user() { return { id: 'demo-user', email: 'demo@example.test' }; },
  async profile() { return { email: 'demo@example.test', is_admin: L.get('role') === 'admin', client_id: selectedDemo() }; },
  async login() {}, async logout() {},
  async clients() { return [{ id: 'demo', name: 'Studio Noord' }, ...caseProfiles().map(p => ({id: p.id, name: p.name})), ...(L.get('clients') || [])]; },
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
const w = (nl, en) => lang === 'en' ? en : nl;
const icon = (name = 'arrow') => {
  const paths = { arrow: 'M5 12h14m-6-6 6 6-6 6', home: 'm3 10 9-7 9 7v11h-7v-7h-4v7H3Z', pen: 'm15 4 5 5M4 20l5-1L21 7l-5-5L4 14Z', chat: 'M21 11a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4Z', file: 'M14 2H5v20h14V7ZM14 2v6h6M8 13h8m-8 4h6', chart: 'M4 20V10m8 10V4m8 16v-7', check: 'm5 12 4 4L19 6', mail: 'M3 5h18v14H3Zm0 0 9 8 9-8', folder: 'M3 5h7l3 3h8v13H3Z' };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.arrow}"/></svg>`;
};
let flushWorkspace = async () => {};
const navItem = (key, name, glyph) => `<a href="#/${key}" class="nav-item ${(location.hash.replace(/^#\/?/, '') || '') === key ? 'active' : ''}" ${(location.hash.replace(/^#\/?/, '') || '') === key ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${name}</span></a>`;
const shell = (inner, back) => `
<div class="portal-layout">
<aside class="sidebar">
  <a class="brand" href="#/" aria-label="Cycling Incubators"><img src="logo.png" alt="Cycling Incubators"><span>${w('Jouw werkruimte', 'Your workspace')}</span></a>
  <div class="workspace-name"><span class="tiny">${w('SAMENWERKING', 'WORKSPACE')}</span><strong>${esc(S.clientName || w('Welkom', 'Welcome'))}</strong><span class="workspace-dot">${w('Met Loek Luijbregts', 'With Loek Luijbregts')}</span></div>
  ${S.client ? `<nav class="side-nav" aria-label="${w('Werkruimte', 'Workspace')}">
  ${navItem('', w('Overzicht', 'Overview'), 'home')}${navItem('aanbod', w('Je aanbod', 'Your offer'), 'pen')}${navItem('gesprek', esc(currentCase()?.actionLabel || w('Eerste gesprek', 'First conversation')), 'chat')}${navItem('afspraken', w('Onze afspraken', 'Our agreement'), 'file')}${navItem('rapporten', w('Resultaten', 'Results'), 'chart')}
  </nav><div class="nav-secondary">${navItem('documenten', w('Bronnen & documenten', 'Sources & documents'), 'folder')}</div>` : ''}
  ${S.profile?.is_admin ? `<a class="admin-link" href="#/admin">${icon('folder')}${u('admin')}</a>` : ''}
  <a class="partner" href="mailto:loek@cyclingincubators.com"><span class="avatar">L.</span><span><strong>Loek Luijbregts</strong><small>${w('Een vraag? Mail me.', 'A question? Email me.')}</small></span>${icon('mail')}</a>
</aside>
<section class="workspace-shell">
  <header class="topbar"><a href="#/" class="mobile-brand">CI<span> / ${w('Werkruimte', 'Workspace')}</span></a><span class="topbar-caption">${w('Goed werk begint met een goed gesprek.', 'Good work starts with a good conversation.')}</span><nav aria-label="${w('Account', 'Account')}"><span class="lang"><a href="#" data-l="nl" class="${lang === 'nl' ? 'on' : ''}">NL</a><a href="#" data-l="en" class="${lang === 'en' ? 'on' : ''}">EN</a></span>${S.profile && !DEMO ? `<a href="#" id="out">${u('out')}</a>` : ''}</nav></header>
  ${DEMO ? `<div class="demo-strip"><span><b>${w('Voorbeeldomgeving', 'Example workspace')}</b> · ${currentCase() ? w('Privéprofielen op dit apparaat.', 'Private profiles on this device.') : w('Fictieve gegevens. Wijzigingen blijven op dit apparaat.', 'Fictional data. Changes stay on this device.')}</span><div class="profile-picker"><label for="case-select">${w('Profiel', 'Profile')}</label><select id="case-select"><option value="demo" ${S.client === 'demo' ? 'selected' : ''}>Studio Noord · fictief</option>${caseProfiles().map(p => `<option value="${esc(p.id)}" ${S.client === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div><button class="text-button" id="import-cases">${w('Laad privéprofielen', 'Load private profiles')}</button><input id="case-file" type="file" accept="application/json,.json" hidden><button class="text-button" data-demo-role>${S.profile?.is_admin ? w('Bekijk als klant', 'View as client') : w('Bekijk als Loek', 'View as Loek')}</button><button class="text-button" data-demo-reset>${w('Herstel dit profiel', 'Reset this profile')}</button><span id="import-error" role="alert"></span></div>` : ''}
  <main>${back ? `<a class="back-link" href="#/">← ${w('Overzicht', 'Overview')}</a>` : ''}${currentCase() ? `<div class="case-context"><span class="eyebrow">${esc(currentCase().kind)} · ${esc(currentCase().asOf)}</span><p>${esc(currentCase().context)}</p><small>${w('Reconstructie: afspraken en terugblik uit bronnen; aanbodteksten, feedback en vervolgstappen zijn concepten voor deze preview. Geen actuele klantstatus.', 'Reconstruction: agreements and retrospective from sources; offer copy, feedback and next steps are preview drafts. This is not a live client status.')}</small></div>` : ''}${inner}</main>
</section></div>`;
const bind = () => {
  const o = document.getElementById('out'); if (o) o.onclick = async e => { e.preventDefault(); await flushWorkspace(); await store.logout(); location.hash = ''; location.reload(); };
  document.querySelectorAll('[data-l]').forEach(a => a.onclick = async e => { e.preventDefault(); await flushWorkspace(); lang = a.dataset.l; LS.set('ci_lang', lang); document.documentElement.lang = lang; route(); });
  document.querySelectorAll('[data-demo-role]').forEach(a => a.onclick = async () => { await flushWorkspace(); L.set('role', S.profile?.is_admin ? 'client' : 'admin'); await refreshIdentity(); });
  document.querySelectorAll('[data-demo-reset]').forEach(a => a.onclick = async () => {
    await flushWorkspace();
    const profile = currentCase(), id = S.client;
    const resp = Object.fromEntries(Object.entries(L.get('resp') || {}).filter(([key]) => !key.startsWith(id + '/')));
    L.set('resp', { ...resp, ...(profile ? profileResponses([profile]) : DEMO_RESPONSES) });
    L.set('reports', [...(L.get('reports') || []).filter(r => r.client_id !== id), ...(profile?.reports || [])]);
    L.set('appr', Object.fromEntries(Object.entries(L.get('appr') || {}).filter(([key]) => !key.startsWith(id + '/'))));
    await refreshIdentity();
  });
  const select = document.getElementById('case-select');
  if (select) select.onchange = async () => { await flushWorkspace(); L.set('selected', select.value); await refreshIdentity(); };
  const file = document.getElementById('case-file'), load = document.getElementById('import-cases');
  if (load) load.onclick = () => file.click();
  if (file) file.onchange = async () => {
    try {
      if (!file.files[0]) return;
      if (file.files[0].size > 500000) throw new Error('Profielbestand is te groot.');
      const profiles = readProfiles(JSON.parse(await file.files[0].text()));
      await flushWorkspace();
      const ids = new Set(profiles.map(p => p.id));
      L.set('caseProfiles', [...caseProfiles().filter(p => !ids.has(p.id)), ...profiles]);
      L.set('resp', { ...(L.get('resp') || {}), ...profileResponses(profiles) });
      L.set('reports', [...(L.get('reports') || []).filter(r => !ids.has(r.client_id)), ...profiles.flatMap(p => p.reports)]);
      L.set('selected', profiles[0].id);
      await refreshIdentity();
    } catch (error) { document.getElementById('import-error').textContent = error.message; }
  };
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
function statusLabel(status) {
  return status === 'ready' ? w('Bespreekbaar', 'Ready to discuss') : status === 'review' ? w('Voor feedback', 'For feedback') : w('Werkversie', 'Working draft');
}
const pageHeading = (eyebrow, title, lead = '') => `<div class="page-heading"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;
const emptyState = (title, text, action = '') => `<div class="empty-state">${icon('pen')}<h2>${title}</h2><p>${text}</p>${action}</div>`;
function offerPaper(data, compact = false) {
  if (!data.title && !data.deliverable) return emptyState(w('Je aanbod krijgt hier vorm.', 'Your offer will take shape here.'), w('Begin bij wat je voor een opdrachtgever kunt betekenen. We werken het samen uit.', 'Start with what you can contribute to a buyer. We will work it out together.'), `<a class="btn" href="#/aanbod">${w('Begin aan je aanbod', 'Start your offer')}${icon()}</a>`);
  return `<div class="paper ${compact ? 'compact' : ''}"><div class="paper-top"><span>${w('JOUW AANBOD', 'YOUR OFFER')}</span><span class="status-pill">${statusLabel(data.status)}</span></div><h2>${esc(data.title || w('Nog zonder titel', 'Untitled'))}</h2><div class="paper-rule"></div>${data.buyer ? `<div class="paper-for">${w('Voor', 'For')} ${esc(data.buyer)}</div>` : ''}<p class="paper-delivery">${esc(data.deliverable || '')}</p>${data.benefit ? `<div class="paper-value"><span>${w('DIT WILLEN WE BEREIKEN', 'INTENDED VALUE')}</span><p>${esc(data.benefit)}</p></div>` : ''}${!compact && data.boundaries ? `<div class="paper-boundaries"><span>${w('AFSPRAKEN', 'BOUNDARIES')}</span><p>${esc(data.boundaries)}</p></div>` : ''}${data.price ? `<div class="paper-price"><span>${w('Jouw voorgestelde prijs', 'Your proposed price')}</span><strong>${esc(data.price)}</strong></div>` : ''}</div>`;
}
async function saveWork(patch, client = S.client) {
  const previous = await store.getResp(client, 'werkruimte');
  await store.saveResp(client, 'werkruimte', { ...previous, ...patch });
}
async function reviewAction() {
  await flushWorkspace();
  const current = workspaceFrom(await store.allResp(S.client));
  const patch = reviewPatch(current.status, S.profile.is_admin);
  if (patch) await saveWork(patch);
  await route();
}
function bindReview() {
  document.querySelectorAll('[data-review]').forEach(button => button.onclick = async () => {
    button.disabled = true;
    try { await reviewAction(); } catch { button.disabled = false; const message = document.getElementById('work-save'); if (message) message.textContent = w('Nog niet opgeslagen. Probeer opnieuw.', 'Not saved yet. Try again.'); }
  });
}
async function viewHome() {
  const [responses, reports] = await Promise.all([store.allResp(S.client), store.reports(S.client)]);
  const data = workspaceFrom(responses), review = data.status === 'review', ready = data.status === 'ready';
  const nextTitle = review ? (S.profile.is_admin ? w('Een aanbod om samen te bekijken.', 'An offer to review together.') : w('Je aanbod ligt klaar voor feedback.', 'Your offer is ready for feedback.')) : ready ? w('Maak je eerste gesprek concreet.', 'Prepare your first conversation.') : w('Maak helder wat iemand bij je koopt.', 'Make it clear what someone can buy.');
  const nextLead = currentCase()?.nextLead || (review ? w('Je werkversie en je vraag staan bij elkaar. Gebruik ze in jullie volgende gesprek.', 'Your working draft and question are together. Use them in your next conversation.') : ready ? w('Kies een bedrijf, bereid je bericht voor en spreek een volgende stap af.', 'Choose a company, prepare your message and agree a next step.') : w('Voor wie is het, wat krijgt diegene en waarom is dat waardevol? Je werkversie staat al klaar.', 'Who is it for, what do they receive and why does it matter? Your working draft is ready.'));
  $app.innerHTML = shell(`${pageHeading(w('JOUW WERKPLEK MET LOEK', 'YOUR WORKSPACE WITH LOEK'), w('Je volgende stap,<br><em>samen met Loek.</em>', 'Your next step,<br><em>together with Loek.</em>'))}
  <div class="home-grid"><section class="next-card"><div class="eyebrow">${w('NU AAN DE SLAG', 'YOUR NEXT STEP')}<span>${review ? '02' : ready ? '03' : '01'}</span></div><h2>${esc(currentCase()?.nextTitle || nextTitle)}</h2><p>${esc(nextLead)}</p><a class="btn ink" href="#/${ready ? 'gesprek' : 'aanbod'}">${ready ? w('Bereid je gesprek voor', 'Prepare your conversation') : w('Werk verder aan je aanbod', 'Work on your offer')}${icon()}</a><div class="next-owner"><span class="owner-dot"></span>${review ? w('Loek is aan zet', 'Loek’s turn') : w('Jij bent aan zet · Loek denkt mee', 'Your turn · Loek works with you')}</div></section>
  <section class="roles-card"><div class="eyebrow">${w('ZO WERKEN WE SAMEN', 'HOW WE WORK TOGETHER')}</div><div class="role-row"><span class="role-initial">${esc(S.clientName?.charAt(0) || 'J')}</span><div><h3>${w('Jij brengt de praktijk.', 'You bring the real situation.')}</h3><p>${w('Je ervaring, voorbeelden en wat je wilt bereiken. Korte antwoorden zijn genoeg.', 'Your experience, examples and what you want to achieve. Short answers are enough.')}</p></div></div><div class="role-row"><span class="role-initial dark">L.</span><div><h3>${w('Loek helpt kiezen en uitwerken.', 'Loek helps you choose and build.')}</h3><p>${w('Van losse gedachten naar een aanbod, een prijs en een gesprek waar je mee verder kunt.', 'From scattered ideas to an offer, a price and a conversation you can act on.')}</p></div></div><a class="inline-link" href="#/afspraken">${w('Bekijk onze afspraken', 'View our agreement')}${icon()}</a></section></div>
  <div class="section-heading"><div><div class="eyebrow">${w('DIT BOUWEN WE OP', 'WHAT WE ARE BUILDING')}</div><h2>${w('Alles wat je nodig hebt om verder te komen.', 'What you need to move forward.')}</h2></div><a class="inline-link" href="#/aanbod">${w('Open je werkversie', 'Open your draft')}${icon()}</a></div>
  <div class="home-bottom"><section class="offer-teaser">${offerPaper(data, true)}</section><div class="side-stack"><a class="resource-card" href="#/gesprek"><span class="resource-icon">${icon('chat')}</span><div><h3>${w('Van aanbod naar gesprek', 'From offer to conversation')}</h3><p>${w('Een eerste bericht op basis van jouw aanbod. Klaar om zelf aan te passen.', 'A first message based on your offer. Ready for you to adapt.')}</p></div>${icon()}</a><a class="resource-card" href="#/rapporten"><span class="resource-icon">${icon('chart')}</span><div><h3>${w('Wat heeft het opgeleverd?', 'What did it lead to?')}</h3><p>${reports.length ? w(`${reports.length} gedeelde update(s).`, `${reports.length} shared update(s).`) : w('Hier verzamelen we resultaten en besluiten. Er is nog geen update gedeeld.', 'Collect results and decisions here. No update has been shared yet.')}</p></div>${icon()}</a><p class="quiet-note">${w('Een compliment, een aanvraag en een betaalde opdracht zijn verschillende signalen. We houden ze uit elkaar.', 'A compliment, an enquiry and a paid assignment are different signals. We keep them separate.')}</p></div></div>`);
  bind();
}
function workField(key, label, hint, value, short = false) {
  return `<div class="work-field"><label for="work-${key}">${label}</label>${hint ? `<p class="field-hint" id="hint-${key}">${hint}</p>` : ''}${short ? `<input id="work-${key}" data-work="${key}" type="text" value="${esc(value || '')}" ${hint ? `aria-describedby="hint-${key}"` : ''}>` : `<textarea id="work-${key}" data-work="${key}" ${hint ? `aria-describedby="hint-${key}"` : ''}>${esc(value || '')}</textarea>`}</div>`;
}
function coachFeedback(data) {
  if (S.profile.is_admin) return workField('coach_note', w('Feedback van Loek', 'Feedback from Loek'), w('Wat valt je op en welke volgende stap spreken jullie af? De klant kan dit hier teruglezen.', 'What stands out and what is the agreed next step? The client can read this here.'), data.coach_note);
  return `<div class="coach-feedback"><span class="eyebrow">${w('FEEDBACK VAN LOEK', 'FEEDBACK FROM LOEK')}</span><p>${esc(data.coach_note || w('Hier komt de terugkoppeling van Loek.', 'Loek’s feedback will appear here.'))}</p></div>`;
}
function reviewControl(data) {
  if (reviewPatch(data.status, S.profile.is_admin)) return `<button class="btn" data-review>${data.status === 'review' ? w('Besproken · naar het eerste gesprek', 'Discussed · prepare the conversation') : w('Vraag Loek om feedback', 'Ask Loek for feedback')}${icon()}</button>`;
  return `<p class="hint">${data.status === 'review' ? w('Je vraag staat bij je aanbod, klaar voor jullie volgende gesprek.', 'Your question is saved with the offer, ready for your next conversation.') : w('Bespreekbaar. Je kunt nu je eerste gesprek voorbereiden.', 'Ready to discuss. You can now prepare your first conversation.')}</p>`;
}
function wireWorkspace(data) {
  let patch = {}, timer = null, queue = Promise.resolve();
  const client = S.client;
  const badge = document.getElementById('work-save');
  const save = () => {
    clearTimeout(timer);
    if (!Object.keys(patch).length) return queue;
    const pending = patch; patch = {};
    queue = queue.catch(() => {}).then(async () => {
      try { await saveWork(pending, client); if (badge?.isConnected) { badge.textContent = w('Opgeslagen', 'Saved'); badge.dataset.state = 'saved'; } }
      catch (error) { patch = { ...pending, ...patch }; if (badge?.isConnected) { badge.textContent = w('Niet opgeslagen · probeer opnieuw', 'Not saved · try again'); badge.dataset.state = 'error'; } throw error; }
    });
    return queue;
  };
  flushWorkspace = save;
  if (badge) badge.onclick = () => save().catch(() => {});
  document.querySelectorAll('[data-work]').forEach(el => el.addEventListener('input', () => {
    const key = el.dataset.work; data[key] = el.value; patch[key] = el.value;
    if (OFFER_FIELDS.some(f => f[0] === key) && data.status !== 'draft') {
      data.status = 'draft'; patch.status = 'draft';
      const status = document.getElementById('work-status'); if (status) status.textContent = statusLabel(data.status);
      const control = document.getElementById('review-control'); if (control) { control.innerHTML = reviewControl(data); bindReview(); }
    }
    if (badge) { badge.textContent = w('Wijzigingen bewaren…', 'Saving changes…'); badge.dataset.state = 'saving'; }
    const preview = document.getElementById('offer-preview'); if (preview) preview.innerHTML = offerPaper(data);
    const message = document.getElementById('outreach-draft'); if (message && key !== 'message' && !message.dataset.edited && !data.message) message.value = outreachText(data, lang);
    clearTimeout(timer); timer = setTimeout(() => save().catch(() => {}), 650);
  }));
}
function bindCopy(id, text, outputId) {
  const button = document.getElementById(id); if (!button) return;
  button.onclick = async () => { const output = document.getElementById(outputId); try { await navigator.clipboard.writeText(text()); if (output) output.textContent = w('Gekopieerd. Je kunt de tekst nu gebruiken.', 'Copied. You can now use the text.'); } catch { if (output) output.textContent = w('Selecteer en kopieer de tekst hieronder.', 'Select and copy the text below.'); } };
}
async function viewOffer() {
  const data = workspaceFrom(await store.allResp(S.client));
  const fields = currentCase() ? OFFER_FIELDS.map(field => {
    const [key] = field;
    if (key === 'buyer') return [key, 'Voor wie is dit?', 'Who is this for?', 'Kies één herkenbare koper, klant of bezoeker.', 'Choose one recognisable buyer, client or visitor.'];
    if (key === 'problem') return [key, 'Waar help je bij?', 'What do you help with?', 'Wat zoekt of mist die persoon?', 'What is this person looking for or missing?'];
    if (key === 'deliverable') return [key, 'Wat krijgt de klant of bezoeker?', 'What does the client or visitor receive?', 'Beschrijf wat iemand concreet krijgt.', 'Describe what someone actually receives.'];
    if (key === 'benefit') return [key, 'Wat maakt dat waardevol?', 'Why is that valuable?', 'Wat wordt makkelijker, beter of mogelijk? Maak onderscheid tussen een doel en een resultaat.', 'What becomes easier, better or possible? Keep goals and results separate.'];
    return field;
  }) : OFFER_FIELDS;
  $app.innerHTML = shell(`${pageHeading(w('SAMEN SCHERPSTELLEN', 'WORKING TOGETHER'), w('Een aanbod dat je<br><em>kunt uitleggen.</em>', 'An offer you<br><em>can explain.</em>'), w('Werk aan de tekst, bekijk wat er verandert en leg je vraag aan Loek voor.', 'Work on the text, see it take shape and leave your question for Loek.'))}
  <div class="work-toolbar"><span class="status-pill" id="work-status">${statusLabel(data.status)}</span><button class="save-status" id="work-save" type="button" aria-live="polite">${w('Alles wat je invult wordt bewaard', 'Your changes are saved automatically')}</button></div>
  <div class="editor-grid"><div class="work-editor"><div class="editor-intro"><span class="eyebrow">${w('JOUW WERKVERSIE', 'YOUR WORKING DRAFT')}</span><p>${w('Schrijf zoals je het aan iemand zou vertellen. De tekst hoeft nog niet perfect te zijn.', 'Write as you would explain it to someone. It does not need to be perfect yet.')}</p></div>${fields.map(([key, nl, en, hintNl, hintEn]) => workField(key, w(nl, en), w(hintNl, hintEn), data[key], ['title', 'price'].includes(key))).join('')}
  <section class="feedback-box">${workField('note', w('Waar wil je met Loek naar kijken?', 'What would you like to discuss with Loek?'), w('Een concrete twijfel of vraag is genoeg.', 'One specific question or doubt is enough.'), data.note)}${coachFeedback(data)}<div id="review-control">${reviewControl(data)}</div></section></div>
  <aside class="preview-column"><div class="preview-label"><span class="eyebrow">${w('ZO KOMT HET OVER', 'HOW IT READS')}</span><span class="live-dot">${w('Je tekst verschijnt hier', 'Your text appears here')}</span></div><div id="offer-preview">${offerPaper(data)}</div><button id="copy-offer" class="btn ghost full-width">${w('Kopieer je aanbod', 'Copy your offer')}${icon('file')}</button><span class="hint" id="copy-message" aria-live="polite"></span></aside></div>`);
  bind(); wireWorkspace(data); bindReview(); bindCopy('copy-offer', () => offerText(data, lang), 'copy-message');
}
async function viewConversation() {
  const data = workspaceFrom(await store.allResp(S.client));
  $app.innerHTML = shell(`${pageHeading(w('VAN AANBOD NAAR OPDRACHT', 'FROM OFFER TO ASSIGNMENT'), currentCase() ? esc(currentCase().actionTitle) : w('Een echt gesprek<br><em>begint klein.</em>', 'A real conversation<br><em>starts small.</em>'), currentCase() ? esc(currentCase().actionLead) : w('Kies wie je wilt benaderen. Hieronder staat een eerste bericht, samengesteld uit je eigen aanbod.', 'Choose who to approach. Below is a first message assembled from your own offer.'))}
  <div class="conversation-grid"><section class="work-editor">${workField('prospects', w('Met wie wil je hierover spreken?', 'Who would you like to speak with?'), w('Noem een bedrijf of contact en waarom je juist nu aan hen denkt.', 'Name a company or contact and why you are thinking of them now.'), data.prospects)}<div class="small-guide"><div class="eyebrow">${w('VOOR JE OP VERZENDEN DRUKT', 'BEFORE YOU SEND')}</div><ol><li>${w('Maak de aanleiding persoonlijk en controleer de naam.', 'Make the reason personal and check the name.')}</li><li>${w('Vraag om één logische volgende stap.', 'Ask for one sensible next step.')}</li><li>${w('Kies een moment om op te volgen.', 'Choose when to follow up.')}</li></ol></div><button class="save-status" id="work-save" aria-live="polite">${w('Alles wat je invult wordt bewaard', 'Your changes are saved automatically')}</button></section>
  <section class="message-paper"><div class="paper-top"><span>${w('JE EERSTE BERICHT', 'YOUR FIRST MESSAGE')}</span><span>${w('Concept', 'Draft')}</span></div><label class="sr-only" for="outreach-draft">${w('Bericht voor je opdrachtgever', 'Message for your buyer')}</label><textarea id="outreach-draft" data-work="message">${esc(data.message || outreachText(data, lang))}</textarea><p class="field-hint">${w('Vervang [naam] en [je naam] en voeg je echte aanleiding toe. Dit is een begintekst op basis van wat je invulde.', 'Replace [name] and [your name] and add your real reason for reaching out. This is a starting text based on your inputs.')}</p><button id="copy-outreach" class="btn">${w('Kopieer je bericht', 'Copy your message')}${icon()}</button><p class="hint" id="message-copy" aria-live="polite"></p></section></div>`);
  bind(); wireWorkspace(data);
  const message = document.getElementById('outreach-draft'); message.oninput = () => { message.dataset.edited = 'true'; };
  bindCopy('copy-outreach', () => message.value, 'message-copy');
}
function caseSources(profile) {
  return `<div class="case-sources"><span class="eyebrow">${w('BRONNEN BIJ DIT PROFIEL', 'PROFILE SOURCES')}</span>${profile.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}${icon()}</a>`).join('')}</div>`;
}
function viewCaseAgreement(profile) {
  $app.innerHTML = shell(`${pageHeading(w('BEVESTIGDE OPDRACHT', 'CONFIRMED ENGAGEMENT'), w('Dit is wat we<br><em>hebben afgesproken.</em>', 'What we<br><em>agreed.</em>'), w('Historische afspraken uit de bronstukken. Concepten en nog niet bevestigde uitbreidingen staan daar expliciet bij.', 'Historical agreements from source documents. Drafts and unconfirmed extensions are labelled.'))}<div class="agreement-grid"><section class="agreement-paper">${profile.agreement.map(a => `<div class="agreement-item"><span class="eyebrow">${esc(a.title)}</span><p>${esc(a.value)}</p></div>`).join('')}</section><aside class="agreement-side"><h2>${w('Terug naar de bron', 'Back to the source')}</h2><p>${w('Deze reconstructie vervangt de oorspronkelijke afspraak niet. Bronmails openen in je eigen mailbox.', 'This reconstruction does not replace the original agreement. Source emails open in your own mailbox.')}</p>${caseSources(profile)}</aside></div>`);
  bind();
}
async function viewAgreement() {
  if (currentCase()) return viewCaseAgreement(currentCase());
  const responses = await store.allResp(S.client), brief = responses.brief || {};
  const sections = [[w('Waar we samen aan werken', 'What we work on together'), brief['f0.l0']], [w('Wat binnen de samenwerking valt', 'Scope of our work together'), brief['f10.l0']], [w('Start', 'Start'), brief['f11.r0']], [w('Eerste oplevering', 'First delivery'), brief['f11.r1']]];
  $app.innerHTML = shell(`${pageHeading(w('ONZE SAMENWERKING', 'OUR WORK TOGETHER'), w('Duidelijk voor jou.<br><em>Duidelijk voor mij.</em>', 'Clear for you.<br><em>Clear for me.</em>'), w('Hier staan de afspraken met Loek. De prijs van het aanbod dat jij aan je eigen klant doet, staat bij Je aanbod.', 'These are your agreements with Loek. The price you propose to your own buyer is in Your offer.'))}<div class="agreement-grid"><section class="agreement-paper">${sections.map(([title, value]) => `<div class="agreement-item"><span class="eyebrow">${title}</span><p>${esc(value || w('Nog samen vast te leggen.', 'Still to agree together.'))}</p></div>`).join('')}<a class="inline-link" href="#/brief">${w('Open de volledige opdrachtbrief', 'Open the full project brief')}${icon()}</a></section><aside class="agreement-side"><h2>${w('Voorstel en akkoord', 'Proposal and agreement')}</h2><p>${w('Het voorstel en de voorwaarden ontvang je van Loek. Controleer die samen voordat je akkoord geeft.', 'You receive the proposal and terms from Loek. Review them together before agreeing.')}</p><a class="btn ghost" href="#/voorstel">${w('Bekijk het akkoord', 'View agreement')}${icon()}</a><a class="inline-link" href="mailto:loek@cyclingincubators.com">${w('Stel een vraag aan Loek', 'Ask Loek a question')}${icon('mail')}</a></aside></div>`);
  bind();
}
async function viewDocuments() {
  const responses = await store.allResp(S.client);
  $app.innerHTML = shell(`${pageHeading(w('ALS JE IETS WILT TERUGZOEKEN', 'WHEN YOU NEED TO LOOK SOMETHING UP'), w('Bronnen &<br><em>documenten.</em>', 'Sources &<br><em>documents.</em>'), w('De bestaande documenten blijven beschikbaar. Je hoeft ze niet allemaal opnieuw in te vullen om aan je aanbod te werken.', 'The existing documents remain available. You do not need to complete them all again to work on your offer.'))}<div class="document-list">${STEPS.map(s => `<a href="#/${s.key}" class="document-row">${icon('file')}<div><strong>${s[lang][0]}</strong><span>${s[lang][1]}</span></div><span class="document-status">${Object.values(responses[s.key] || {}).some(v => v) ? w('Bevat input', 'Has input') : w('Openen', 'Open')}</span>${icon()}</a>`).join('')}</div>${S.profile.is_admin ? `<div class="export-row"><button class="btn ghost" id="cp">${u('copy')}${icon('file')}</button><span id="cpm" class="hint" aria-live="polite"></span></div>` : ''}`);
  bind(); bindCopy('cp', () => asText(responses, S.clientName) + '\n\n' + offerText(workspaceFrom(responses), lang), 'cpm');
}
async function viewDoc(key) {
  const doc = DOCS[key], data = await store.getResp(S.client, key), meta = stepOf(key);
  const body = doc.fields ? doc.fields.map((f, i) => `<details class="source-section" ${i === 0 ? 'open' : ''}><summary>${esc(tr(f.title))}</summary>${field(i, f, data)}</details>`).join('') : `<div class="card">${checklist(key, doc, data)}</div>`;
  $app.innerHTML = shell(`<div class="label">${u('doc')}</div><h1>${meta[0]}</h1><p class="lead">${meta[1]}</p><p class="source-note">${w('Dit is een brondocument. Open alleen het onderdeel waar je aan wilt werken.', 'This is a source document. Open only the section you need.')}</p>${body}`, true);
  bind(); wireAutosave(S.client, key, data);
}
async function viewVoorstel() {
  if (currentCase()) return viewCaseAgreement(currentCase());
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
  $app.innerHTML = shell(`<div class="label">${u('doc')}</div><h1>${currentCase() ? w('Resultaten & open punten', 'Results & open questions') : u('repH')}</h1><p class="lead">${currentCase() ? w('Terugblik op basis van de genoemde bronnen. Geen automatisch gemeten dashboard.', 'Retrospective based on the listed sources. These are not automatically measured metrics.') : u('repLead')}</p>
  ${currentCase() ? caseSources(currentCase()) : ''}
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
  try { await flushWorkspace(); } catch { return; }
  flushWorkspace = async () => {};
  document.documentElement.lang = lang;
  if (S.loadError) return viewLoadError();
  if (!S.profile) return viewLogin();
  const k = (location.hash.replace(/^#\/?/, '') || '');
  if ((k === 'admin' || !S.client) && S.profile.is_admin) return viewAdmin();
  if (!S.client) { $app.innerHTML = shell(`<h1>${u('almostH')}</h1><p class="lead">${u('almostP')}</p>`); return bind(); }
  if (k === 'aanbod') return viewOffer();
  if (k === 'gesprek') return viewConversation();
  if (k === 'afspraken') return viewAgreement();
  if (k === 'documenten') return viewDocuments();
  if (k === 'voorstel') return viewVoorstel();
  if (k === 'rapporten') return viewRapporten();
  if (DOCS[k]) return viewDoc(k);
  return viewHome();
}
(async function init() {
  if (DEMO && !L.get('seeded')) { L.set('resp', DEMO_RESPONSES); L.set('reports', []); L.set('seeded', true); }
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
