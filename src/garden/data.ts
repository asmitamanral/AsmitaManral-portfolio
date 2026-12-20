export interface RealmPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fog: string;
  fogDensity: number;
  waterDeep: string;
  waterShallow: string;
  waterGlow: string;
  auroraA: string;
  auroraB: string;
  accent: string;
  portalGlow: string;
  hemiSky: string;
  hemiGround: string;
  keyColor: string;
  keyIntensity: number;
  moonColor: string;
}

export interface RealmHighlight {
  label: string;
  value: string;
}

export interface RealmProject {
  title: string;
  category: string;
  summary: string;
  detail: string;
}

export interface RealmLink {
  label: string;
  href: string;
}

export interface RealmDef {
  id: 'lily-trail' | 'swan-lake' | 'wisteria-lagoon' | 'koi-bridge' | 'lotus-sanctum';
  index: number;
  shortLabel: string;
  chapter: string;
  title: string;
  subtitle: string;
  trailStart: number;
  trailCenter: number;
  portalT: number;
  palette: RealmPalette;
  quote: string;
  heading: string;
  paragraphs: string[];
  highlights?: RealmHighlight[];
  projects?: RealmProject[];
  links?: RealmLink[];
}

export interface PortalDef {
  t: number;
  entersRealm: number;
  label: string;
}

export const REALMS: RealmDef[] = [
  {
    id: 'lily-trail',
    index: 0,
    shortLabel: 'Lily Trail',
    chapter: 'Chapter I',
    title: 'Starlight Lily Trail',
    subtitle: 'Winding stone slabs, glowing lilies & warm stone lanterns',
    trailStart: 0,
    trailCenter: 0.08,
    portalT: 0.16,
    palette: {
      skyTop: '#243154',
      skyMid: '#465178',
      skyHorizon: '#c9a6b3',
      fog: '#686b86',
      fogDensity: 0.0056,
      waterDeep: '#122624',
      waterShallow: '#294c47',
      waterGlow: '#f2c8d8',
      auroraA: '#7bbcd4',
      auroraB: '#e6a8c6',
      accent: '#d6645a',
      portalGlow: '#ffcfb0',
      hemiSky: '#c6d2ea',
      hemiGround: '#32423a',
      keyColor: '#fff1e3',
      keyIntensity: 1.38,
      moonColor: '#fff2dc',
    },
    quote: 'Every quiet path opens into a garden of light.',
    heading: 'Hello, I’m Asmita Manral',
    paragraphs: [
      'Welcome to my midnight swan garden — an interactive 3D storybook journey through the work, craft, and stories behind my portfolio. Scroll, drag, or press Walk to follow the stone trail past moon gates, lakeside pavilions, and cherry blossom boughs.',
      'I am a first-year B.Tech student in Computer Science and Engineering at IIIT Naya Raipur, based in Bhilai. I build full-stack web applications, explore on-device AI, and design editorial visuals with care for composition and feeling.',
    ],
    highlights: [
      { label: 'Institution', value: 'IIIT Naya Raipur' },
      { label: 'Hackasol 5.0', value: 'GovTech Track Winner' },
      { label: 'Model Size', value: '1.9 KB Edge AI' },
      { label: 'Class X / XII', value: '98% / 90%' },
    ],
  },
  {
    id: 'swan-lake',
    index: 1,
    shortLabel: 'Swan Lake',
    chapter: 'Chapter II',
    title: 'Swan Lake & Moon Pavilion',
    subtitle: 'Gliding white swans, moon gates, lotuses & mirrored water',
    trailStart: 0.16,
    trailCenter: 0.28,
    portalT: 0.38,
    palette: {
      skyTop: '#2b2854',
      skyMid: '#52497e',
      skyHorizon: '#cca8be',
      fog: '#6d6285',
      fogDensity: 0.0052,
      waterDeep: '#182430',
      waterShallow: '#314954',
      waterGlow: '#f5bcd9',
      auroraA: '#bfa8eb',
      auroraB: '#ebb2d0',
      accent: '#c96f9d',
      portalGlow: '#ffcae4',
      hemiSky: '#d4cdf0',
      hemiGround: '#383b4a',
      keyColor: '#ffedf6',
      keyIntensity: 1.32,
      moonColor: '#fff0f7',
    },
    quote: 'Like a lotus flower, we rise from quiet water and radiate light.',
    heading: 'About & Journey',
    paragraphs: [
      'I scored 98% (9.8 CGPA) in Class X at Sri Sankara Vidyalaya, Bhilai with 100% in Mathematics and Sanskrit, followed by 90% in Class XII at Shri Shankaracharya Vidyalaya. Today I study Computer Science & Engineering at IIIT Naya Raipur (expected 2030).',
      'Beyond code, discipline shapes how I build: I am a national-level rhythmic gymnast and three-time state gold medalist, a professional classical dancer, and hold a diploma in painting — alongside a High Commendation at NIT Raipur MUN 2026.',
    ],
    highlights: [
      { label: 'Athletics', value: '3× State Gold Gymnast' },
      { label: 'Arts', value: 'Professional Classical Dancing & Painting' },
      { label: 'Diplomacy', value: 'MUN High Commendation' },
      { label: 'Clubs', value: 'E-Cell & Finance Club' },
    ],
  },
  {
    id: 'wisteria-lagoon',
    index: 2,
    shortLabel: 'Wisteria',
    chapter: 'Chapter III',
    title: 'Bioluminescent Wisteria Lagoon',
    subtitle: 'Cascading lilac curtains, luminous waterfall & hovering crystals',
    trailStart: 0.38,
    trailCenter: 0.5,
    portalT: 0.6,
    palette: {
      skyTop: '#1d3a57',
      skyMid: '#376178',
      skyHorizon: '#9fc5c9',
      fog: '#527782',
      fogDensity: 0.0052,
      waterDeep: '#0f2b30',
      waterShallow: '#22595e',
      waterGlow: '#a6f0f0',
      auroraA: '#8de2e0',
      auroraB: '#cab0e8',
      accent: '#3d9a94',
      portalGlow: '#a6e8f2',
      hemiSky: '#c4e4ea',
      hemiGround: '#2b4747',
      keyColor: '#eefafa',
      keyIntensity: 1.38,
      moonColor: '#edfcfc',
    },
    quote: 'Curiosity turns quiet ideas into luminous prototypes.',
    heading: 'Selected Work',
    paragraphs: [
      'A curated grove of software, on-device AI, and visual design projects created across hackathons, symposiums, and campus teams.',
    ],
    projects: [
      {
        title: 'GT-02 Scam Detector',
        category: 'GovTech Winner · Hackasol 5.0',
        summary: 'Offline-first app detecting digital payment scams in messages and calls.',
        detail:
          'Built with Nikhil Gavel, Damini Diya Sori, and Rohan Bhandari at IIIT Naya Raipur (Nov 2026). Teaches safer habits and connects users directly to official reporting channels.',
      },
      {
        title: 'CardioSense',
        category: 'Edge AI · MakeInSilicon 2026',
        summary: 'Wearable concept for early detection of pre-cardiac arrest using a 1.9 KB on-device AI model.',
        detail:
          'Concept and team lead for Team Code Blue with Nikhil Gavel and Gautam Batra. Designed for local inference without cloud dependency.',
      },
      {
        title: 'Interview OS',
        category: 'Full-Stack · Team of Four',
        summary: 'Tracker, question bank, progress analytics, and feedback on practice answers.',
        detail:
          'Built with React, Tailwind CSS, Node.js, Express, and MongoDB featuring responsive layouts and theme support.',
      },
      {
        title: 'Campus Design',
        category: 'Visual Identity · Canva',
        summary: 'Posters, social graphics, and event campaigns for campus clubs.',
        detail:
          'Crafted visual systems for the Entrepreneurship Cell and Finance Club at IIIT Naya Raipur.',
      },
    ],
  },
  {
    id: 'koi-bridge',
    index: 3,
    shortLabel: 'Koi Bridge',
    chapter: 'Chapter IV',
    title: 'Arched Bridge & Koi Sanctuary',
    subtitle: 'Vermilion torii, arched red bridge, sakura boughs & koi pond',
    trailStart: 0.6,
    trailCenter: 0.72,
    portalT: 0.82,
    palette: {
      skyTop: '#26344a',
      skyMid: '#4c546b',
      skyHorizon: '#cca9a0',
      fog: '#686b72',
      fogDensity: 0.0052,
      waterDeep: '#10241d',
      waterShallow: '#214237',
      waterGlow: '#ffd4c4',
      auroraA: '#e8c4a6',
      auroraB: '#e8a8be',
      accent: '#d94d3b',
      portalGlow: '#ffd4b8',
      hemiSky: '#e8ded8',
      hemiGround: '#324034',
      keyColor: '#fff2e4',
      keyIntensity: 1.4,
      moonColor: '#fff1dc',
    },
    quote: 'Craft lives where engineering rigor meets painterly stillness.',
    heading: 'Skills & Craft',
    paragraphs: [
      'I enjoy working across the full stack — crafting calm, responsive interfaces in React and Tailwind CSS, connecting them to reliable Node.js, Express, and MongoDB services, and exploring Python and Edge AI for compact local intelligence.',
      'My diploma in painting guides how I approach spacing, color harmony, and hierarchy across posters, social systems, and interactive 3D web experiences.',
    ],
    highlights: [
      { label: 'Frontend', value: 'React · Tailwind CSS' },
      { label: 'Backend', value: 'Node.js · Express · MongoDB' },
      { label: 'Intelligence', value: 'Python · Edge AI' },
      { label: 'Credentials', value: 'Cisco Python 1 & 2 · German 1–3' },
    ],
  },
  {
    id: 'lotus-sanctum',
    index: 4,
    shortLabel: 'Sanctum',
    chapter: 'Chapter V',
    title: 'Celestial Lotus Sanctum',
    subtitle: 'Mirror pool, crystal obelisks & giant blooming lotus',
    trailStart: 0.82,
    trailCenter: 0.94,
    portalT: 0.985,
    palette: {
      skyTop: '#2c2554',
      skyMid: '#544580',
      skyHorizon: '#ccaec8',
      fog: '#6c5d87',
      fogDensity: 0.0049,
      waterDeep: '#1d1e38',
      waterShallow: '#3e3d69',
      waterGlow: '#f2c8f0',
      auroraA: '#a6e0f0',
      auroraB: '#eab0d6',
      accent: '#8a66c9',
      portalGlow: '#f5d4ec',
      hemiSky: '#dbd2f2',
      hemiGround: '#3d3952',
      keyColor: '#fff2fa',
      keyIntensity: 1.44,
      moonColor: '#fff2fc',
    },
    quote: 'Thank you for walking beneath the twilight blossoms.',
    heading: 'Let’s Build Together',
    paragraphs: [
      'I’m actively looking for internships, collaborations, and real-world software or design projects where I can keep learning and contributing thoughtfully.',
      'Reach out directly by email or explore my code and updates on GitHub and LinkedIn.',
    ],
    links: [
      { label: 'asmita26100@iiitnr.edu.in', href: 'mailto:asmita26100@iiitnr.edu.in' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/asmita-manral-9086843b7' },
      { label: 'GitHub', href: 'https://github.com/asmitamanral' },
    ],
  },
];

export const PORTALS: PortalDef[] = [
  { t: 0.16, entersRealm: 1, label: 'Swan Lake & Moon Pavilion' },
  { t: 0.38, entersRealm: 2, label: 'Wisteria Lagoon' },
  { t: 0.6, entersRealm: 3, label: 'Arched Bridge & Koi Sanctuary' },
  { t: 0.82, entersRealm: 4, label: 'Celestial Lotus Sanctum' },
];

export function realmAtT(t: number): number {
  for (let i = REALMS.length - 1; i >= 0; i--) {
    if (t >= REALMS[i].trailStart) return i;
  }
  return 0;
}
