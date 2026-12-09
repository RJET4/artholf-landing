// All words on the page live here. Edit this file to change the copy.
// Lines marked CONFIRM are first drafts that state a fact or a promise
// about the studio and need the owner's sign-off before launch.

export const copy = {
  // Booking: the 30-minute "Intro Call with Artholf Studios" event on Calendly.
  calendlyUrl: 'https://calendly.com/arjit-artholfstudios/30min',
  email: 'artholfstudios@gmail.com',
  cta: 'Book a 30-min call',
  ctaShort: 'Book a call',
  ctaNote: 'Free · 30 minutes · No pitch deck',
  eyebrow: 'Design, CGI and branding studio',
  // Figures confirmed by the studio.
  stats: [
    ['200+', 'Projects delivered for brands'],
    ['100M+', 'Impressions across social for our clients'],
    ['2018', 'Studio founded'],
    ['1', 'Team for brand, CGI and content'],
  ] as [string, string][],
  phones: ['+91 82260 09009', '+91 69094 52960'],

  // The brief asked for 10 headline options. The first is the one in use.
  headlines: [
    'Make your brand impossible to scroll past.',
    'One studio for your brand, CGI and content.',
    'From brand identity to CGI film, under one roof.',
    'Stop briefing four agencies. Brief one studio.',
    'Identity, CGI and content built as 1 system.',
    '3 disciplines, 1 studio, every surface of your brand.',
    'Launch your next product with one creative team.',
    'Your brand designed, rendered and launched by one team.',
    'Design, CGI and social for brands going global.',
    'Look like one brand on pack, screen and feed.',
  ],
  headlineLines: ['Make your brand', 'impossible to', 'scroll past.'],
  // The last line of the headline types these in turn.
  rotate: ['scroll past.', 'ignore.', 'forget.'],
  sub: 'Artholf is a design and CGI studio. We build brand identities, CGI films, websites and social content for consumer brands worldwide, as one team, since 2018.',
  // Same names as the Calendly event description.
  clients: ['Marvel', 'Spotify', 'Adidas Originals', 'One8 by Virat Kohli', 'Jaquar', 'Mufti', 'Parryware', 'Higgsfield'],

  pains: [
    // Words between *stars* are the highlighted phrase.
    'Your product is *better* than the way it’s being shown.',
    'Three vendors. Three versions of your brand. *Nobody owns the whole picture.*',
    'Every launch *starts from zero*, because nothing was built to be reused.',
  ],
  painAnswer: {
    lines: ['*One* team.', '*One* system.', '*Every* surface.'],
    body: 'We design the identity, render the film, build the site and run the feed together, so every launch looks like the same brand.',
  },

  servicesIntro: 'What we do',
  pillars: [
    {
      key: 'brand',
      title: 'Brand',
      includes: ['Brand strategy', 'Visual identity', 'Packaging', 'Guidelines', 'Campaign design'],
      body: 'We study your audience and category, agree the creative direction with you, then build the identity: logo system, type, colour, art direction, packaging and the guidelines your team will use every day.',
      proof: ['take', 'creatara', 'ivory', 'laiyu'],
    },
    {
      key: 'cgi',
      title: 'CGI and brand films',
      includes: ['CGI product films', 'Brand films', '3D visualisation', 'Launch films', 'Video editing', 'Stage and music visuals'],
      body: 'Product films built in 3D, so the launch does not wait on a shoot, a set or a sample. We model, light, animate and edit in-house, then cut versions for every format you need.',
      proof: ['kilo', 'jaguar', 'yelhomie', 'one8'],
    },
    {
      key: 'digital',
      title: 'Digital',
      includes: ['Websites', 'Social content', 'Launch campaigns', 'AI-assisted visuals'],
      body: 'Websites and social content designed from the same system as your identity. We plan, design and produce the posts, reels and pages that keep the brand consistent after launch day.',
      proof: ['bigme', 'higgsfield', 'hamlet', 'kisan'],
    },
  ],

  processTitle: 'How a project runs',
  processCta: 'Step one is the call. Pick a time',
  process: [
    { title: 'Tell us what you’re building', body: 'On the first call we cover your product, audience, timeline and what you want to launch or change.' },
    { title: 'Agree scope and direction', body: 'We set out deliverables and dates, then establish the creative direction with your team.' },
    { title: 'Design, refine, hand over', body: 'We make the work, refine it with your feedback and deliver every file ready for launch.' },
  ],
  // Circles shown above the three steps.
  processImages: ['gcc-b', 'laiyu-a', 'jag-b'],

  benefitsTitle: 'What you get',
  benefits: [
    'One brand everywhere: on pack, on site, in feed and on film.',
    'Quality and price point that read at a glance.',
    'Product films without waiting on a shoot.',
    'One team to brief, not four vendors to manage.',
    'New products and campaigns without rebuilding the identity.',
    'Clear guidelines and ready-to-post assets for your team.',
  ],

  // CONFIRM: location, hours and working promises.
  timezones: {
    title: 'Built for clients abroad',
    body: 'We work from India with teams in the US, UK, Europe and Australia. You get one lead contact, a shared project board and review calls scheduled in your working hours.',
    points: [
      ['UK & Europe', 'Overlap through your morning and early afternoon'],
      ['US East', 'Overlap at the start of your day'],
      ['US West', 'Recorded walkthroughs, replies waiting when you log on'],
    ],
  },

  // PLACEHOLDER: replace with three real, approved client quotes.
  testimonialsTitle: 'What clients say',
  testimonials: [
    { theme: 'New launch', image: '20', quote: '', name: '', role: '' },
    { theme: 'Brand refresh', image: 'vimaal-a', quote: '', name: '', role: '' },
    { theme: 'Working together', image: 'hamlet-a', quote: '', name: '', role: '' },
  ],

  faqTitle: 'Questions',
  faqCta: 'Something else? Ask us on the call',
  // CONFIRM: timelines, pricing approach and file lists.
  faq: [
    {
      q: 'What kinds of brands do you work with?',
      a: 'Mostly consumer brands: food and drink, wellness, fashion, music, hospitality, mobility and lifestyle products, along with real-estate developers. We also work with service companies that need a full identity, such as Global Climate Company.',
    },
    {
      q: 'Can you work with our existing brand identity?',
      a: 'Yes. Many projects start from an identity that already exists. We can design packaging, produce CGI and film, or run social content inside your current guidelines.',
    },
    {
      q: 'What’s included, and what files do we receive?',
      a: 'It depends on scope, and the proposal lists every deliverable. Identity projects end with logo files, type and colour specs and a guidelines document. Packaging ends with print-ready artwork. Film and CGI are delivered as final masters plus cut-downs for each platform.',
    },
    {
      q: 'How long does a project take?',
      a: 'It depends on scope. After the first call you get a proposal with a fixed timeline and review dates, so you know when each stage lands.',
    },
    {
      q: 'How much does a project cost?',
      a: 'Every project is quoted on scope. The main factors are the number of deliverables, the length and complexity of any CGI or film, and how many rounds of review you need. You get a fixed quote before work starts.',
    },
    {
      q: 'Can you roll the work out to more products later?',
      a: 'Yes. We build identities and packaging as systems, so adding a product, a variant or a new campaign extends what exists and does not start again.',
    },
  ],

  close: {
    lines: ['Let’s make', 'the *next* one.'],
    body: 'Pick a time below. Thirty minutes, no deck: tell us what you’re building and we’ll tell you how we’d approach it.',
    alt: 'Prefer email?',
    // Taken from the Calendly event description.
    agenda: [
      'Look at where your brand and content stand today',
      'Talk through what’s working, what isn’t, and the quick wins',
      'See if we’re a fit. If not, you still leave with ideas you can use',
    ],
  },
  // Add Instagram / Behance links here once the exact profile URLs are confirmed.
  social: [['All projects', 'https://www.artholfstudios.com/projects']] as [string, string][],
};
