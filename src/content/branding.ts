// Brand identity portfolio: /branding and /branding/[slug].
// Images live in public/branding/<folder>/<page>.webp (1800px) and <page>-s.webp (760px),
// exported from the guideline PDFs in "Artholf Branding Guidelines Projects".
// An image id is "folder/page", e.g. "ivory/03". A bare "03" means the brand's own folder.

export type Tag = 'identity' | 'guidelines' | 'packaging' | 'retail' | 'campaign' | 'digital' | 'evolution';

export const tagNames: Record<Tag, string> = {
  identity: 'Identity',
  guidelines: 'Guidelines',
  packaging: 'Packaging',
  retail: 'Signage and retail',
  campaign: 'Campaigns',
  digital: 'Digital',
  evolution: 'Evolution',
};

export type Chapter = { title: string; text: string; rows: string[][] };

export type Brand = {
  slug: string;
  name: string;
  sector: string;
  place?: string;
  scope: string[];
  tags: Tag[];
  bg: string; // page colour on the case study and on hover in the index
  ink: string;
  accent: string;
  ar: number; // page aspect ratio (width / height) of this brand's guideline
  line: string;
  summary: string;
  cover: string;
  peek: string[]; // flip-book frames shown when hovering the brand in the index
  chapters: Chapter[];
  pages: string[]; // every exported page, for the page-by-page strip
  compare?: { before: string; after: string; beforeLabel: string; afterLabel: string };
};

const range = (folder: string, pages: string) => pages.split(' ').map((p) => `${folder}/${p}`);

export const brands: Brand[] = [
  {
    slug: 'ivory',
    name: 'Ivory Infrawork',
    sector: 'Real estate developer',
    place: 'Indore, India',
    scope: ['Brand identity', 'Guidelines', 'Signage', 'Stationery', 'Digital', 'Art direction'],
    tags: ['identity', 'guidelines', 'retail', 'digital'],
    bg: '#471d1f',
    ink: '#f0e6d6',
    accent: '#e9dcc6',
    ar: 16 / 9,
    line: 'Built the way it was drawn.',
    summary:
      'A design-led real estate developer, founded by architects and developers. The identity is drawn like one of their buildings: precise, calm and made to stay relevant for generations.',
    cover: '01',
    peek: ['01', '03', '05', '08', '11', '22'],
    chapters: [
      {
        title: 'The mark',
        text: 'A monogram set on an architectural grid beside a quiet, wide-spaced wordmark. Cherry velvet, vanilla silk and a marble texture come from the materials of the homes themselves.',
        rows: [['03'], ['04', '06']],
      },
      {
        title: 'Character',
        text: 'Five words steer every decision: considered, exacting, calm, honest, private. The photography and the copy are held to the same standard as the buildings.',
        rows: [['08'], ['09', '16'], ['23']],
      },
      {
        title: 'In the world',
        text: 'Hoardings, site signage, stationery, embossing, social and digital, all drawn from one system.',
        rows: [['11'], ['14', '22'], ['05', '21'], ['24', '17'], ['25']],
      },
    ],
    pages: range('ivory', '01 03 04 05 06 08 09 11 14 16 17 21 22 23 24 25'),
  },
  {
    slug: 'creatara',
    name: 'Creatara',
    sector: 'Electric mobility',
    place: 'India',
    scope: ['Brand identity', 'Guidelines', 'Launch', 'Showroom', 'Digital', 'Art direction'],
    tags: ['identity', 'guidelines', 'retail', 'campaign', 'digital'],
    bg: '#050506',
    ink: '#f4f4f4',
    accent: '#ff6a2b',
    ar: 16 / 9,
    line: 'Engineered with purpose. Designed to evolve.',
    summary:
      'An Indian electric mobility brand at the meeting point of culture, community and technology. The identity had to feel like the machine: fast, precise and built with its riders.',
    cover: '01',
    peek: ['01', '02', '15', '16', '25', '29'],
    chapters: [
      {
        title: 'The mark',
        text: 'A faceted monogram and a spaced, technical wordmark, with one gradient used like a heat signature. Clear rules stop it being stretched, rotated or recoloured.',
        rows: [['19'], ['04', '28']],
      },
      {
        title: 'Type and tone',
        text: 'An engineering-led type system that reads like a spec sheet, and copy that talks the way riders do.',
        rows: [['07'], ['14', '16'], ['02']],
      },
      {
        title: 'Launch and space',
        text: 'From the reveal stage to the showroom floor, the app, the stand and the merch.',
        rows: [['29'], ['17', '25'], ['22', '27'], ['15']],
      },
    ],
    pages: range('creatara', '01 02 04 07 14 15 16 17 19 22 25 27 28 29'),
  },
  {
    slug: 'vimals',
    name: 'Vimals',
    sector: "Women's ethnic wear",
    place: 'Indore, India',
    scope: ['Brand identity', 'Guidelines', 'Pattern', 'Packaging', 'Art direction', 'Campaign'],
    tags: ['identity', 'guidelines', 'packaging', 'campaign'],
    bg: '#3d0304',
    ink: '#f3e7d6',
    accent: '#e3a72f',
    ar: 16 / 9,
    line: "Grace doesn't shout. It reigns.",
    summary:
      "A wholesale women's ethnic wear house with a wide range of traditional and contemporary apparel. The brand needed to feel premium yet accessible, rooted in Indian craft, and trusted at scale.",
    cover: '01',
    peek: ['01', '04', '08', '11', '17', '21'],
    chapters: [
      {
        title: 'Mark and pattern',
        text: 'A refined, high-contrast wordmark and a floral motif that repeats into a brand pattern for bags, ribbons and seals.',
        rows: [['07'], ['08', '09']],
      },
      {
        title: 'Colour from the craft',
        text: 'The palette is taken from thread: deep maroon, antique gold, saffron and soft black.',
        rows: [['05'], ['06']],
      },
      {
        title: 'Art direction',
        text: 'Culture-first imagery. Landscapes, heritage and light, with the clothes always the hero.',
        rows: [['04'], ['17', '18'], ['21']],
      },
      {
        title: 'In use',
        text: 'Bags, wax seals, lookbooks and social, all carrying the same quiet confidence.',
        rows: [['11', '14'], ['15', '16']],
      },
    ],
    pages: range('vimals', '01 04 05 06 07 08 09 11 14 15 16 17 18 21'),
  },
  {
    slug: 'bigme',
    name: 'BIGME',
    sector: 'Supplements',
    place: 'India',
    scope: ['Brand evolution', 'Guidelines', 'Product families', 'Packaging', 'AI-ready brand kit'],
    tags: ['identity', 'guidelines', 'packaging', 'evolution', 'digital'],
    bg: '#0a0a0a',
    ink: '#f2f2f2',
    accent: '#e6372b',
    ar: 16 / 9,
    line: 'Mono brand. Colourful products.',
    summary:
      'A supplement brand that started with gummies and grew into tablets, powders, protein and collagen. We kept the name, the weight and the attitude, and rebuilt the system around them, written for people and for AI tools.',
    cover: 'bigmeold/06',
    peek: ['bigmeold/06', 'bigme/01', 'bigme/10', 'bigme/16', 'bigmeold/17', 'bigme/17'],
    compare: {
      before: 'bigmeold/13',
      after: 'bigme/07',
      beforeLabel: '2024 · many colours, two-tone',
      afterLabel: '2026 · one colour, almost always',
    },
    chapters: [
      {
        title: 'Where it started',
        text: 'The 2024 identity: a heavy, forward-leaning wordmark and a loud colour set for the first gummies.',
        rows: [['bigmeold/01'], ['bigmeold/09', 'bigmeold/17']],
      },
      {
        title: 'Twelve rules',
        text: 'Two logo versions, one colour almost always, big type with tight spacing. Each rule is written so a designer, or an AI tool, can follow it without guessing.',
        rows: [['bigme/03'], ['bigme/04', 'bigme/08'], ['bigme/05']],
      },
      {
        title: 'Product families',
        text: 'One product line, one colour family. Three typefaces with three jobs. The brand stays black and white, and the products bring the colour.',
        rows: [['bigme/10'], ['bigme/16', 'bigme/11']],
      },
      {
        title: 'In motion',
        text: 'Real, grainy imagery and one idea per frame.',
        rows: [['bigme/17'], ['bigme/19', 'bigmeold/22']],
      },
    ],
    pages: [...range('bigmeold', '01 06 09 13 17 22'), ...range('bigme', '01 03 04 05 07 08 10 11 16 17 19')],
  },
  {
    slug: 'gcc',
    name: 'Global Climate Company',
    sector: 'Climate action',
    place: 'Australia',
    scope: ['Brand identity', 'Guidelines', 'Campaign', 'Digital', 'Merchandise'],
    tags: ['identity', 'guidelines', 'campaign', 'digital'],
    bg: '#0f2c32',
    ink: '#eaf4f1',
    accent: '#5f88da',
    ar: 16 / 9,
    line: 'From reef to outback, every ecosystem matters.',
    summary:
      'An Australian climate company that restores ecosystems and helps communities take climate action, from the red outback to the blue oceans and green bushlands.',
    cover: '01',
    peek: ['01', '02', '16', '18', '21', '23'],
    chapters: [
      {
        title: 'The mark',
        text: 'A bold monogram with a stacked descriptor, built on a clear grid and tested against every misuse.',
        rows: [['09'], ['10', '15']],
      },
      {
        title: 'Colour from the land',
        text: 'Deep ocean teal, mangrove green, sky blue and mint, taken from the landscapes the company protects.',
        rows: [['02'], ['21']],
      },
      {
        title: 'Campaign',
        text: 'Out-of-home, digital and merchandise, with nature always the hero.',
        rows: [['18'], ['03', '16'], ['17', '19'], ['23'], ['08']],
      },
    ],
    pages: range('gcc', '01 02 03 08 09 10 15 16 17 18 19 21 23'),
  },
  {
    slug: 'we-are-behind-you',
    name: 'We Are Behind You',
    sector: 'Music and live events',
    scope: ['Brand identity', 'Guidelines', 'Event campaigns', 'Posters', 'Merch'],
    tags: ['identity', 'guidelines', 'campaign'],
    bg: '#0b0000',
    ink: '#ffffff',
    accent: '#e80202',
    ar: 16 / 9,
    line: "Lose yourself in the rhythm. We've got your back.",
    summary:
      'More than a name, a movement: a music brand that curates nights where sound, energy and emotion collide. The identity had to work in the dark, at volume.',
    cover: 'wab/01',
    peek: ['wab/01', 'wab/06', 'wab/07', 'wab/11', 'wab/17', 'wab/24'],
    chapters: [
      {
        title: 'The mark',
        text: 'A chrome-to-flat symbol and a heavy wordmark, built to sit on a crowd, a screen or a wristband.',
        rows: [['wab/10'], ['wab/11', 'wab/08']],
      },
      {
        title: 'Type and colour',
        text: 'Two typefaces, white, black and one red.',
        rows: [['wab/13'], ['wab/07']],
      },
      {
        title: 'On the night',
        text: 'Posters, screens, tees and stickers for every event drop.',
        rows: [['wab/06'], ['wab/17', 'wab/19'], ['wab/24', 'wab/25'], ['wab/21', 'wab/23'], ['wab/22']],
      },
    ],
    pages: range('wab', '01 02 06 07 08 10 11 13 17 19 21 22 23 24 25'),
  },
  {
    slug: 'laiyu',
    name: 'Laiyu',
    sector: 'Indigenous whiskey',
    place: 'Manipur, India',
    scope: ['Brand identity', 'Packaging', 'Illustration', 'Guidelines'],
    tags: ['identity', 'guidelines', 'packaging'],
    bg: '#0d0b08',
    ink: '#f5f3de',
    accent: '#8a2a24',
    ar: 1.6,
    line: 'Refining heritage into elegance.',
    summary:
      'An indigenous whiskey from Sekmai, Manipur, made from unpolished rice fermented with the sacred hamei. Hand-drawn village scenes wrap the bottle, and a mark drawn from the craft signs it.',
    cover: '01',
    peek: ['01', '02', '03', '09', '11', '12'],
    chapters: [
      {
        title: 'The story',
        text: 'Every illustration comes from the making of the whiskey: the rice, the trees, the cart and the pot.',
        rows: [['02']],
      },
      {
        title: 'The system',
        text: 'A classic serif, a strict logo and four label colourways.',
        rows: [['08'], ['07', '09']],
      },
      {
        title: 'The bottle',
        text: 'Labels, stationery, wrapping paper and gift packs.',
        rows: [['03'], ['05', '10'], ['11', '06'], ['12']],
      },
    ],
    pages: range('laiyu', '01 02 03 05 06 07 08 09 10 11 12'),
  },
  {
    slug: 'take',
    name: 'Takè',
    sector: 'Matcha',
    scope: ['Brand identity', 'Packaging', 'Merch', 'Guidelines'],
    tags: ['identity', 'guidelines', 'packaging'],
    bg: '#2bb673',
    ink: '#08160e',
    accent: '#272727',
    ar: 1.5,
    line: 'Slow down. Sip with intention.',
    summary:
      'A contemporary take on matcha culture: clean, intentional and refined. The brand balances tradition with modern living and turns an everyday drink into a moment of calm focus.',
    cover: '01',
    peek: ['01', '03', '04', '08', '10'],
    chapters: [
      {
        title: 'Essence',
        text: 'One green, one charcoal, and plenty of space.',
        rows: [['03'], ['04']],
      },
      {
        title: 'Product',
        text: 'Canisters, origin storytelling and posters.',
        rows: [['08'], ['07', '10']],
      },
      {
        title: 'Beyond the cup',
        text: 'Merch and signage that keep the calm.',
        rows: [['06', '09']],
      },
    ],
    pages: range('take', '01 03 04 06 07 08 09 10'),
  },
  {
    slug: 'varae',
    name: 'Varaé',
    sector: 'Wellness',
    scope: ['Brand identity', 'Packaging', 'Guidelines', 'Digital'],
    tags: ['identity', 'guidelines', 'packaging', 'digital'],
    bg: '#7d3d27',
    ink: '#f3eadb',
    accent: '#3b5e5a',
    ar: 1.5,
    line: 'Breathe. Balance. Belong.',
    summary:
      'A modern wellness brand built around calm, balance and intentional living, for people who move fast and think deeply. It does not ask you to stop your life. It helps you breathe inside it.',
    cover: '01',
    peek: ['01', '02', '07', '09', '13', '14'],
    chapters: [
      {
        title: 'The mark',
        text: 'A soft, flowing wordmark that holds its shape in cream, terracotta and deep teal.',
        rows: [['03'], ['08']],
      },
      {
        title: 'Type and colour',
        text: 'An expressive display face for headlines and a clean grotesk for text, over a palette of sage, cream, terracotta and teal.',
        rows: [['04'], ['09']],
      },
      {
        title: 'In use',
        text: 'Packaging, print and social, all at the same calm pace.',
        rows: [['02'], ['07', '11'], ['13'], ['14', '06']],
      },
    ],
    pages: range('varae', '01 02 03 04 06 07 08 09 11 13 14'),
  },
  {
    slug: 'river-aside',
    name: 'River Aside',
    sector: 'Sport',
    scope: ['Brand identity', 'Kit', 'Signage', 'Merch'],
    tags: ['identity', 'retail'],
    bg: '#02231a',
    ink: '#f2f5f3',
    accent: '#bfe3cf',
    ar: 16 / 9,
    line: 'A mark built to move.',
    summary:
      'A compact identity for a sports brand: a forward-leaning wordmark with a figure in motion, one deep green, and its first outings on kit, signage and merch.',
    cover: 'riveraside/01',
    peek: ['riveraside/01', 'riveraside/02', 'riveraside/04', 'riveraside/06'],
    chapters: [
      {
        title: 'The system',
        text: 'One mark, one green, and a wordmark that leans forward like the people wearing it.',
        rows: [['riveraside/02'], ['riveraside/04', 'riveraside/05'], ['riveraside/06']],
      },
    ],
    pages: range('riveraside', '01 02 04 05 06'),
  },
];

// The folder a brand's bare page numbers point to.
const folderOf: Record<string, string> = {
  ivory: 'ivory', creatara: 'creatara', vimals: 'vimals', bigme: 'bigme', gcc: 'gcc',
  'we-are-behind-you': 'wab', laiyu: 'laiyu', take: 'take', varae: 'varae', 'river-aside': 'riveraside',
};

export const full = (b: Brand, id: string) => (id.includes('/') ? id : `${folderOf[b.slug]}/${id}`);

// The brand an image belongs to.
export const brandFor = (id: string) => {
  const folder = id.split('/')[0];
  const slug = folder === 'bigmeold' ? 'bigme' : Object.keys(folderOf).find((s) => folderOf[s] === folder);
  return brands.find((b) => b.slug === slug)!;
};
export const src = (id: string) => `/branding/${id}.webp`;
export const small = (id: string) => `/branding/${id}-s.webp`;
export const mid = (id: string) => `/branding/${id}-m.webp`;
// Three widths, so phones and ordinary screens never download the 1800px file.
export const set = (id: string) => `${small(id)} 760w, ${mid(id)} 1200w, ${src(id)} 1800w`;

// Aspect ratio of a page, by the guideline it came from.
const arOf: Record<string, number> = { laiyu: 1.6, take: 1.5, varae: 1.5 };
export const ratio = (id: string) => arOf[id.split('/')[0]] ?? 16 / 9;

export const brandUrl = (b: Brand) => `/branding/${b.slug}`;

// "Inside the guidelines" reel on the index page.
export const reel: { slug: string; id: string; cap: string }[] = [
  { slug: 'ivory', id: 'ivory/03', cap: 'Logo grid' },
  { slug: 'ivory', id: 'ivory/04', cap: 'Colour' },
  { slug: 'ivory', id: 'ivory/17', cap: 'Misuse and icons' },
  { slug: 'creatara', id: 'creatara/19', cap: 'Logo system' },
  { slug: 'creatara', id: 'creatara/07', cap: 'Typography' },
  { slug: 'creatara', id: 'creatara/28', cap: "Don'ts" },
  { slug: 'vimals', id: 'vimals/07', cap: 'Logo rules' },
  { slug: 'vimals', id: 'vimals/05', cap: 'Colour' },
  { slug: 'vimals', id: 'vimals/08', cap: 'Pattern' },
  { slug: 'bigme', id: 'bigme/03', cap: 'The 12 rules' },
  { slug: 'bigme', id: 'bigme/08', cap: 'Never do this' },
  { slug: 'bigme', id: 'bigme/10', cap: 'Colour families' },
  { slug: 'gcc', id: 'gcc/09', cap: 'Logo grid' },
  { slug: 'gcc', id: 'gcc/10', cap: 'Type misuse' },
  { slug: 'gcc', id: 'gcc/02', cap: 'Colour' },
  { slug: 'we-are-behind-you', id: 'wab/10', cap: 'Wordmark' },
  { slug: 'we-are-behind-you', id: 'wab/13', cap: 'Typography' },
  { slug: 'laiyu', id: 'laiyu/08', cap: 'Typography' },
  { slug: 'laiyu', id: 'laiyu/07', cap: 'Logo misuse' },
  { slug: 'take', id: 'take/03', cap: 'Personality' },
  { slug: 'varae', id: 'varae/04', cap: 'Type and colour' },
  { slug: 'varae', id: 'varae/03', cap: 'The mark' },
];

// Pages on the spinning ring in the hero.
export const ringPages = [
  'ivory/01', 'creatara/01', 'vimals/01', 'bigme/01', 'gcc/01', 'wab/01', 'laiyu/01', 'take/01', 'varae/01',
  'riveraside/01', 'ivory/08', 'creatara/15', 'vimals/04', 'bigme/16', 'gcc/18', 'wab/06', 'laiyu/03', 'varae/13',
  'creatara/29', 'vimals/17', 'wab/24', 'ivory/11',
];

// Frames for the opening flip-book.
export const flipPages = [
  'ivory/01', 'creatara/04', 'vimals/05', 'bigme/03', 'gcc/02', 'wab/08', 'laiyu/08', 'take/03', 'varae/04',
  'ivory/04', 'creatara/19', 'vimals/07', 'bigme/10', 'gcc/09', 'wab/11', 'laiyu/09', 'varae/08', 'ivory/17',
  'creatara/28', 'vimals/08', 'bigme/08', 'gcc/10', 'wab/13', 'riveraside/01',
];

// Pages in all eleven guideline books (BIGME has two), counted from the PDFs.
export const guidelineBooks = 11;
export const guidelinePages = 212;

export const capabilities: { title: string; text: string; seen: string[] }[] = [
  {
    title: 'Brand direction and guidelines',
    text: 'Evolve the identity you have, or build a new one: art direction, photography, type, colour and storytelling, then guidelines with do’s and don’ts and templates your team can edit.',
    seen: ['ivory', 'bigme', 'vimals'],
  },
  {
    title: 'Brand families',
    text: 'Distinct worlds for sub-brands and product lines that still read as one company.',
    seen: ['bigme', 'creatara', 'laiyu'],
  },
  {
    title: 'Campaigns and art direction',
    text: 'Concepts, key visuals, shoots and films, with CGI made in-house.',
    seen: ['vimals', 'we-are-behind-you', 'gcc'],
  },
  {
    title: 'Retail, signage and space',
    text: 'Windows, in-store communication, signage, hoardings and launch events.',
    seen: ['ivory', 'creatara', 'river-aside'],
  },
  {
    title: 'Digital touchpoints',
    text: 'Social templates, e-commerce, performance ads and CRM, all from the same system.',
    seen: ['gcc', 'varae', 'ivory'],
  },
  {
    title: 'Ongoing creative direction',
    text: 'A standing creative partner that reviews key work, keeps the standard and supports in-house teams.',
    seen: [],
  },
];
