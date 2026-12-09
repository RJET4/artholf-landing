// Every circle on the page. Images live in /public/orbit.
// Numbered files are circles from the artholfstudios.com home page.
// Named files (take-a, kilo-a …) are the best stills and film frames from each project page,
// plus newer client work supplied by the studio (creatara, ivory, alraza, hamlet, kisan, bhag).
// A file that also exists in /public/loops plays as a short silent video.
export type Pillar = 'brand' | 'cgi' | 'digital';
export type Project = { slug: string; name: string; kind: string; page?: boolean };

const SITE = 'https://www.artholfstudios.com/';

export const projects: Record<string, Project> = {
  kilo: { slug: 'kilo', name: 'Kilogram × Marvel', kind: 'CGI campaign teaser' },
  take: { slug: 'take', name: 'Takè Matcha', kind: 'Identity and packaging' },
  higgsfield: { slug: 'higgsfield', name: 'Higgsfield', kind: 'AI cinematics collaboration' },
  yelhomie: { slug: 'yelhomie', name: 'Spotify Rap 91 Live', kind: 'Concert stage visuals' },
  laiyu: { slug: 'laiyu', name: 'Laiyu', kind: 'Identity and packaging' },
  bigme: { slug: 'bigme', name: 'BIGME', kind: 'Brand, creative and social' },
  jaguar: { slug: 'jaguar', name: 'Jaquar Lights', kind: 'CGI product film' },
  vimaal: { slug: 'vimaal', name: 'Vimals', kind: 'Rebrand and relaunch' },
  solesearch: { slug: 'solesearch', name: 'Solesearch', kind: 'Retail, campaign and 3D' },
  one8: { slug: 'one8', name: 'One8 Commune', kind: 'Launch film and reels' },
  gcc: { slug: 'gcc', name: 'Global Climate Company', kind: 'Brand identity' },
  oju: { slug: 'oju', name: 'OJU', kind: 'Restaurant launch visuals' },
  roadburner: { slug: 'roadburner', name: 'Roadburner', kind: 'CGI product showcase' },
  varae: { slug: 'varae', name: 'Varaé', kind: 'Identity and packaging' },
  mufti: { slug: 'mufti', name: 'Mufti 2.0', kind: 'Launch campaign and identity' },
  smoke: { slug: 'smoke', name: 'Where is Smoke', kind: 'Tour documentary and poster' },
  ace: { slug: 'ace', name: 'ACE Exhibition', kind: 'Event visuals' },
  muzzle: { slug: 'muzzle', name: 'Diamonds & Pearls', kind: 'Spotify canvas and visualizer' },
  nama: { slug: 'nama', name: 'Nama Home', kind: 'Visual creatives' },
  // Newer work. These have no page on artholfstudios.com yet, so they link to the projects list.
  creatara: { slug: 'creatara', name: 'Creatara', kind: 'Brand identity and guidelines', page: false },
  ivory: { slug: 'ivory', name: 'Ivory Infrawork', kind: 'Brand identity', page: false },
  alraza: { slug: 'alraza', name: 'Alraza Property Developers', kind: 'Social content', page: false },
  hamlet: { slug: 'hamlet', name: 'Hamlet', kind: 'Restaurant social content', page: false },
  kisan: { slug: 'kisan', name: 'Kisan Bahadur', kind: 'Social content and campaigns', page: false },
  bhag: { slug: 'bhag', name: 'Bhag Club', kind: 'Launch campaign, Bhag Shop drop', page: false },
  skatekitchen: { slug: 'skatekitchen', name: 'Skate Kitchen', kind: 'Event shoot, New York' },
};

export const projectUrl = (slug: string) =>
  projects[slug]?.page === false ? `${SITE}projects` : `${SITE}project-pages/${slug}`;

export type Item = { id: string; slug: string; name: string; kind: string; pillar: Pillar; url: string; img: string; video?: string; lead: boolean };

// [file, project slug or '' for studio work, pillar, lead circle for its pillar, has a video loop]
const rows: [string, string, Pillar, boolean, boolean][] = [
  ['kilo-a', 'kilo', 'cgi', true, true],
  ['take-a', 'take', 'brand', true, false],
  ['higgs-a', 'higgsfield', 'digital', true, true],
  ['jag-a', 'jaguar', 'cgi', false, true],
  ['creatara-a', 'creatara', 'brand', false, false],
  ['hamlet-d', 'hamlet', 'digital', false, false],
  ['road-a', 'roadburner', 'cgi', false, true],
  ['ivory-d', 'ivory', 'brand', false, false],
  ['kisan-a', 'kisan', 'digital', false, false],
  ['bhag-a', 'bhag', 'cgi', false, false],
  ['creatara-b', 'creatara', 'brand', false, false],
  ['one8-c', 'one8', 'digital', false, true],
  ['jag-b', 'jaguar', 'cgi', false, false],
  ['ivory-c', 'ivory', 'brand', false, false],
  ['alraza-a', 'alraza', 'digital', false, false],
  ['nama-a', 'nama', 'cgi', false, true],
  ['laiyu-a', 'laiyu', 'brand', false, false],
  ['hamlet-a', 'hamlet', 'digital', false, false],
  ['sole-b', 'solesearch', 'cgi', false, true],
  ['creatara-c', 'creatara', 'brand', false, false],
  ['kisan-d', 'kisan', 'digital', false, false],
  ['ace-a', 'ace', 'cgi', false, true],
  ['gcc-b', 'gcc', 'brand', false, false],
  ['take-c', 'take', 'digital', false, true],
  ['bhag-b', 'bhag', 'cgi', false, false],
  ['ivory-b', 'ivory', 'brand', false, false],
  ['sole-a', 'solesearch', 'digital', false, false],
  ['muzzle-a', 'muzzle', 'cgi', false, true],
  ['varae-b', 'varae', 'brand', false, false],
  ['hamlet-b', 'hamlet', 'digital', false, false],
  ['yel-b', 'yelhomie', 'cgi', false, false],
  ['20', 'take', 'brand', false, false],
  ['kisan-c', 'kisan', 'digital', false, false],
  ['mufti-a', 'mufti', 'brand', false, true],
  ['alraza-d', 'alraza', 'digital', false, false],
  ['vimaal-a', 'vimaal', 'brand', false, false],
  ['skate-a', 'skatekitchen', 'digital', false, false],
  ['bigme-a', 'bigme', 'brand', false, true],
  ['higgs-b', 'higgsfield', 'digital', false, false],
  ['ivory-a', 'ivory', 'brand', false, false],
  ['smoke-a', 'smoke', 'digital', false, false],
  ['vimaal-b', 'vimaal', 'brand', false, false],
];

export const items: Item[] = rows.map(([file, slug, pillar, lead, loop]) => {
  const p = slug ? projects[slug] : null;
  return {
    id: file,
    name: p ? p.name : 'Artholf Studios',
    kind: p ? p.kind : 'Studio work',
    pillar,
    url: p ? projectUrl(p.slug) : `${SITE}gallery`,
    slug,
    img: `/orbit/${file}.webp`,
    video: loop ? `/loops/${file}.mp4` : undefined,
    lead,
  };
});


export const bySlug = (slug: string) => projects[slug];
/** Best circle image for a project (used for no-3D fallbacks). */
export const imageFor = (slug: string) => items.find((i) => i.slug === slug)?.img ?? items[0].img;
export const img = (id: string) => `/orbit/${id}.webp`;
