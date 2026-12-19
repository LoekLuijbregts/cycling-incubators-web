export const OFFER_FIELDS = [
  ['title', 'Naam van je aanbod', 'Name your offer', 'Een korte, herkenbare naam.', 'A short, recognisable name.'],
  ['buyer', 'Voor wie is dit?', 'Who is this for?', 'Eén soort bedrijf of één herkenbare situatie.', 'One type of company or one recognisable situation.'],
  ['problem', 'Waar help je bij?', 'What do you help with?', 'Wat loopt er nu vast bij die opdrachtgever?', 'What is getting in the buyer’s way?'],
  ['deliverable', 'Wat krijgt de opdrachtgever?', 'What will the buyer receive?', 'Maak de opdracht zo concreet mogelijk.', 'Describe the actual work and deliverables.'],
  ['benefit', 'Wat is dat waard voor het bedrijf?', 'Why does it matter to the company?', 'Wat wordt makkelijker, beter of mogelijk? Een verwachting is nog geen bewezen resultaat.', 'What becomes easier, better or possible? An expectation is not a proven result.'],
  ['price', 'Prijs van jouw aanbod', 'Your offer’s price', 'De prijs die jij aan jouw opdrachtgever voorstelt.', 'The price you propose to your own buyer.'],
  ['boundaries', 'Wat spreken jullie af?', 'What are the boundaries?', 'Denk aan tijd, oplevering, correcties en wat buiten de opdracht valt.', 'Include time, delivery, revisions and exclusions.'],
];

export function workspaceFrom(responses = {}) {
  const q = responses.vragenlijst || {}, b = responses.brief || {}, c = responses.contentplan || {};
  return {
    title: '', buyer: c['f2.l0'] || b['f4.l0'] || q['f2.l0'] || '',
    problem: q['f7.l0'] || '', deliverable: '', benefit: q['f12.l0'] || '',
    price: '', boundaries: '', prospects: '', note: '', coach_note: '', status: 'draft',
    ...responses.werkruimte,
  };
}

export function offerText(data, lang = 'nl') {
  const labels = lang === 'en'
    ? ['Offer', 'For', 'Situation', 'You receive', 'Intended value', 'Price', 'Boundaries']
    : ['Aanbod', 'Voor wie', 'Situatie', 'Dit krijg je', 'Beoogde waarde', 'Prijs', 'Afspraken'];
  return ['title', 'buyer', 'problem', 'deliverable', 'benefit', 'price', 'boundaries']
    .map((key, index) => data[key]?.trim() ? `${labels[index]}\n${data[key].trim()}` : '')
    .filter(Boolean).join('\n\n');
}

export function outreachText(data, lang = 'nl') {
  const sentence = value => {
    const text = value.trim();
    return text.charAt(0).toUpperCase() + text.slice(1) + (/[.!?\]]$/.test(text) ? '' : '.');
  };
  if (lang === 'en') return `Hi [name],\n\n[Add your real reason for contacting this company.]\n\nI have an offer for ${data.buyer || '[type of company]'}.\n\nDoes this situation sound familiar?\n${sentence(data.problem || '[Describe the situation.]')}\n\nThe proposed work:\n${sentence(data.deliverable || '[Describe the proposed work.]')}\n\nThe intended value:\n${sentence(data.benefit || '[What would this enable?]')}\n\nWould it be useful to discuss whether this fits your situation?\n\n[Your name]`;
  return `Hoi [naam],\n\n[Voeg je echte aanleiding toe om dit bedrijf te benaderen.]\n\nIk heb een aanbod voor ${data.buyer || '[soort bedrijf]'}.\n\nHerken je deze situatie?\n${sentence(data.problem || '[Beschrijf de situatie.]')}\n\nDit stel ik voor:\n${sentence(data.deliverable || '[Beschrijf de voorgestelde opdracht.]')}\n\nDit willen we bereiken:\n${sentence(data.benefit || '[Wat maakt dit mogelijk?]')}\n\nZullen we kort bespreken of dit past bij jullie situatie?\n\n[Je naam]`;
}

export function reviewPatch(status, isAdmin) {
  if (status === 'review' && isAdmin) return { status: 'ready' };
  if (status === 'draft') return { status: 'review' };
  return null;
}

export const DEMO_RESPONSES = {
  'demo/werkruimte': {
    title: 'Een verhaalworkshop voor nieuwe collega’s',
    buyer: 'HR-teams bij groeiende bedrijven',
    problem: 'nieuwe collega’s krijgen veel informatie, maar missen het verhaal achter het bedrijf',
    deliverable: 'Een workshop van 90 minuten en een korte introductietekst die je intern kunt blijven gebruiken.',
    benefit: 'Nieuwe collega’s kunnen het verhaal in hun eigen woorden vertellen en weten beter waar ze aan bijdragen.',
    price: '€ 950 excl. btw',
    boundaries: 'Eén workshop, maximaal twaalf deelnemers en één correctieronde. Doorlopende contentproductie valt buiten de opdracht.',
    prospects: 'Een bedrijf dat net een nieuw team heeft aangenomen.\nEen organisatie waar ik eerder een bedrijfsfilm maakte.',
    note: 'Ik krijg vaak de vraag om even mee te denken. Hoe maak ik daar een duidelijke betaalde opdracht van?',
    status: 'draft',
  },
  'demo/brief': {
    'f0.l0': 'Samen één aanbod uitwerken en het eerste gesprek met een bedrijf voorbereiden.',
    'f10.l0': 'Eén aanbod, een eerste bericht en feedback tijdens onze samenwerking. De uitvoering voor jouw eigen opdrachtgever is een aparte opdracht.',
    'f11.r0': 'In overleg',
    'f11.r1': 'Een bespreekbare eerste versie',
  },
};
