const text = (value, limit = 12000) => {
  if (typeof value !== 'string' || value.length > limit) throw new Error('Ongeldige tekst in profielbestand.');
  return value;
};
const records = value => {
  if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error('Ongeldige profielgegevens.');
  return Object.fromEntries(Object.entries(value).map(([key, value]) => [text(key, 80), text(value)]));
};

export function readProfiles(bundle) {
  if (bundle?.version !== 1 || !Array.isArray(bundle.profiles) || !bundle.profiles.length || bundle.profiles.length > 10) throw new Error('Dit is geen geldig preview-profielbestand.');
  const ids = new Set();
  return bundle.profiles.map(p => {
    if (!/^case-[a-z0-9-]{1,60}$/.test(p.id) || ids.has(p.id)) throw new Error('Ongeldig of dubbel profiel.');
    ids.add(p.id);
    const profile = { id: p.id, name: text(p.name, 160), kind: text(p.kind, 160), asOf: text(p.asOf, 160), context: text(p.context), actionLabel: text(p.actionLabel, 80), actionTitle: text(p.actionTitle, 200), actionLead: text(p.actionLead), nextTitle: text(p.nextTitle, 200), nextLead: text(p.nextLead), agreement: [], sources: [], responses: {}, reports: [] };
    if (!Array.isArray(p.agreement) || p.agreement.length > 15 || !Array.isArray(p.sources) || p.sources.length > 15 || !Array.isArray(p.reports) || p.reports.length > 10) throw new Error('Ongeldige bron- of afsprakenlijst.');
    profile.agreement = p.agreement.map(a => ({ title: text(a.title, 160), value: text(a.value) }));
    profile.sources = p.sources.map(s => {
      const url = new URL(s.url);
      if (url.protocol !== 'https:') throw new Error('Bronlinks moeten HTTPS gebruiken.');
      return { title: text(s.title, 300), url: url.href };
    });
    for (const [key, value] of Object.entries(p.responses || {})) {
      if (!['werkruimte', 'brief', 'vragenlijst', 'contentplan'].includes(key)) throw new Error('Onbekend document in profiel.');
      profile.responses[key] = records(value);
    }
    if (!profile.responses.werkruimte || !['draft', 'review', 'ready'].includes(profile.responses.werkruimte.status)) throw new Error('Ongeldige werkversie.');
    profile.reports = p.reports.map(r => ({ client_id: p.id, maand: text(r.maand, 250), data: records(r.data) }));
    return profile;
  });
}

export function profileResponses(profiles) {
  return Object.fromEntries(profiles.flatMap(p => Object.entries(p.responses).map(([key, value]) => [`${p.id}/${key}`, value])));
}
