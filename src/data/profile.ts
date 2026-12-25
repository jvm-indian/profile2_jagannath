export const MEDIA = {
  heroLoopVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052837_d9e45929-36e7-4080-b7ae-1d6e0b3612fc.mp4',
  heroPoster:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052643_7d69d62b-d00e-4d3d-b505-11c8a6880ff8.png&w=1920&q=85',
  diveVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052900_326755b7-0208-470f-a280-cf6feb400b92.mp4',
  returnVideo:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/84e0f229-61cf-4457-a722-5f6e53f55f9d.mp4',
  crtStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052834_0c2266d6-ecd0-4214-9c0f-962ee0a75f91.png&w=1920&q=85',
  posterSheet:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_052646_70e44779-a76d-4d71-8b3b-22a0ff0cc17d.png&w=2048&q=85',
  pcGlb:
    'https://cdn.jsdelivr.net/gh/MahumSamar/crt-dive-studio-model@v1/pc.glb',
  portrait:
    '/assets/aistudio/WhatsApp_Image_2026-09-23_at_6.26.41_PM_bc8348bb.jpeg',
  resumePdf:
    '/assets/aistudio/Jagannatha_V_Murthy_Resume__4__dafbde03.pdf',
};

export const PROFILE = {
  fullName: 'Jagannatha V Murthy',
  shortName: 'Jagannatha',
  location: 'Bengaluru, India',
  phone: '+91 8431413473',
  email: 'jagannatha.vm@gmail.com',
  github: 'https://github.com/jvm-indian',
  linkedin: 'https://linkedin.com/in/jagannatha-vedamurthy-171610381',
  legacyPortfolio: 'https://profile-jagannath-mv2i.vercel.app',
  summary:
    'Final-year Computer Science student building applied AI and IoT web apps, from sensor-and-vision waste classification to camera-based therapy games. Smart India Hackathon 2025 National Finalist and multiple hackathon winner.',
};

export interface StagePanel {
  index: string;
  word: string;
  copyLines: string[];
  footnote: string;
}

export const STAGE_PANELS: StagePanel[] = [
  {
    index: '01',
    word: '94%',
    copyLines: [
      'Segregation accuracy on Punarnava',
      'cross-checking YOLO vision with',
      'physical IoT sensor telemetry.',
    ],
    footnote: 'AI & IoT circular waste platform',
  },
  {
    index: '02',
    word: '06',
    copyLines: [
      'Shipped full-stack systems across',
      'civic tech, circular waste, health,',
      'logistics, education & farming.',
    ],
    footnote: 'Live deployments & prototypes',
  },
  {
    index: '03',
    word: '3X',
    copyLines: [
      'Hackathon winner in 2026 — SJBIT,',
      'Django Semi-Hack, and GDG.',
      'SIH 2025 & IIT BHU finalist.',
    ],
    footnote: 'National-level engineering honors',
  },
  {
    index: '04',
    word: '8.35',
    copyLines: [
      'CGPA in B.E. Computer Science',
      'at SJB Institute of Technology,',
      'Bengaluru · 2023–2027 expected.',
    ],
    footnote: 'Class Representative · 2 years',
  },
];

export interface SubDeployment {
  label: string;
  desc: string;
  url: string;
}

export interface ProjectSector {
  zone: string;
  grade: string;
  score: number;
}

export interface AgentNode {
  name: string;
  role: string;
  file: string;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  role: string;
  year: string;
  category: string;
  liveUrl?: string;
  githubUrl?: string;
  techStack: string[];
  headlineMetric: string;
  description: string;
  highlights: string[];
  architectureTitle?: string;
  architecture?: string[];
  agents?: AgentNode[];
  subDeployments?: SubDeployment[];
  sectors?: ProjectSector[];
  posterBg: {
    base: string;
    glow: string;
    sheetPos: string;
    motif: 'grid' | 'circuit' | 'eye' | 'routes' | 'campus' | 'field';
  };
}

export const PROJECTS: Project[] = [
  {
    id: 'civicpulse',
    code: 'PRJ-01',
    title: 'CivicPulse',
    subtitle: "The Neighborhood's Immune System",
    role: 'Full-Stack & AI',
    year: '2026',
    category: 'Civic Tech · Bengaluru',
    liveUrl: 'https://civic-pulse-swart-five.vercel.app/',
    techStack: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS v4',
      'Express',
      'Gemini API (gemini-3.5-flash)',
      'Firebase Auth',
      'Cloud Firestore',
      'Google Maps Platform',
      'Google Translate (14 Languages)',
    ],
    headlineMetric: '5 Modules · 14 Languages',
    description:
      'A full-stack civic infrastructure reporting and monitoring platform built for Bengaluru. Citizens browse live neighborhood issues on an interactive map, submit AI-analyzed photo reports, verify and audit municipal fixes, generate formal escalation complaints, and track civic reputation.',
    highlights: [
      'Immune Grid Map using Google Maps AdvancedMarker pins with an automatic Offline Schematic Grid fallback and billing notice handling.',
      'AI Smart Reporter powered by Gemini Vision returns structured JSON: issue type, severity, estimated age, spread risk, urgency score, municipal authority (BBMP, BWSSB, BESCOM), and summary.',
      'Resolution Proof & AI Audit lets residents upload after-fix photos, compare reported vs. estimated cost, vote Fixed / Not Fixed, and run a Gemini Vision workmanship audit.',
      '1-Tap Complaint Kit Generator drafts a formal escalation letter, WhatsApp message, email subject/body, and social post.',
      'Conversational AI Civic Oracle backed by Gemini (gemini-3.5-flash) answers neighborhood escalation and infrastructure risk questions.',
      'Gated citizen authentication (Email/Password, Passcode CIVIC2026, Google OAuth) keeps browsing open while protecting submissions and reputation rankings.',
      'Real-time Google Translate integration supporting 14 regional and international languages including Kannada, Hindi, Telugu, Tamil, and Malayalam.',
    ],
    architecture: [
      '10m exact-coordinate duplicate guard (same user, 24h window)',
      '24-hour global user cooldown returning hours elapsed & remaining',
      '300m nearby duplicate check using Haversine distance formula',
      '5 unresolved complaints active quota per user',
      '100m community duplicate guard advising residents to upvote existing issues',
    ],
    sectors: [
      { zone: 'Whitefield Tech Corridor', grade: 'D', score: 58 },
      { zone: 'Koramangala Commercial Hub', grade: 'C', score: 76 },
      { zone: 'Indiranagar Residential Ring', grade: 'B', score: 89 },
      { zone: 'HSR Layout Sector 3', grade: 'B', score: 81 },
    ],
    posterBg: {
      base: '#160b06',
      glow: 'rgba(255, 138, 61, 0.34)',
      sheetPos: '96.69% 3.51%',
      motif: 'grid',
    },
  },
  {
    id: 'punarnava',
    code: 'PRJ-02',
    title: 'Punarnava',
    subtitle: 'AI & IoT Circular Waste Platform',
    role: 'Team Lead',
    year: '2026',
    category: 'AI · IoT · Sustainability',
    liveUrl: 'https://django-semihack-vibe-coders.vercel.app',
    techStack: ['Django', 'YOLO', 'IoT Sensors', 'React', 'TypeScript', 'GPS & SMS OTP'],
    headlineMetric: '94% Segregation Accuracy',
    description:
      'Formerly EcoChainAI — an AI and IoT circular waste platform winning the SJBIT National-Level Project Expo 2026 and Build For Campus Django Semi-Hackathon. Cross-checks vision models against physical sensor readings for real-world waste recovery.',
    highlights: [
      'Cross-checked YOLO camera classification against physical IoT sensor data, reaching 94% segregation accuracy.',
      'Shipped a live telemetry dashboard for value recovery and an institutional leaderboard to drive campus engagement.',
      'Engineered a unified reward wallet and verified pickups using GPS coordinates and SMS OTP across three integrated subparts.',
    ],
    subDeployments: [
      {
        label: 'T2A (Temple to Ayurveda)',
        desc: 'Temple waste converted into Ayurvedic and eco-products',
        url: 'https://hindu-green.vercel.app',
      },
      {
        label: 'Cow Dung Bank',
        desc: 'Dung logging and bio-energy routing network',
        url: 'https://cowdungbank.vercel.app',
      },
      {
        label: 'Kabadiwala',
        desc: 'Dry scrap rate cards and competitive bidding marketplace',
        url: 'https://punarnava-two.vercel.app',
      },
    ],
    posterBg: {
      base: '#11100a',
      glow: 'rgba(255, 179, 107, 0.28)',
      sheetPos: '3.40% 3.51%',
      motif: 'circuit',
    },
  },
  {
    id: 'nayanthara',
    code: 'PRJ-03',
    title: 'Nayanthara',
    subtitle: 'Vision Therapy & Wellness Platform',
    role: 'Full-Stack & CV',
    year: '2026',
    category: 'Computer Vision · Health',
    liveUrl: 'https://nayantaramic.vercel.app',
    techStack: ['React', 'TypeScript', 'Node.js', 'Azure Functions', 'Webcam Eye Tracking'],
    headlineMetric: '3 Portals · Webcam Gaze Games',
    description:
      'An interactive vision therapy and cognitive wellness platform combining real-time browser eye-tracking games with clinical tracking portals and guided learning modules.',
    highlights: [
      'Built browser games using webcam eye tracking for gaze alignment, smooth-pursuit, and blink exercises.',
      'Added memory and social-cue reinforcement games tailored for engaging daily therapy sessions.',
      'Shipped dedicated child, doctor, and admin portals alongside AI chat assistants and Bhagavad Gita learning modules.',
    ],
    posterBg: {
      base: '#0e0c14',
      glow: 'rgba(255, 138, 61, 0.28)',
      sheetPos: '3.40% 94.03%',
      motif: 'eye',
    },
  },
  {
    id: 'logistiq',
    code: 'PRJ-04',
    title: 'LogistiQ',
    subtitle: 'Event-Driven Multi-Agent Supply Chain System',
    role: 'Team Lead',
    year: '2025–2026',
    category: 'Agentic AI · Redis · Python',
    githubUrl: 'https://github.com/jvm-indian/logistics',
    techStack: [
      'Python',
      'Redis Pub/Sub',
      'Constrained JSON Agents',
      'CNNs',
      'Temperature & IR Sensors',
      'Web Dashboard API',
      'Telegram Notifier',
    ],
    headlineMetric: '6 AI Agents · Redis Pub/Sub',
    description:
      'An autonomous, event-driven multi-agent supply chain monitoring and decision system built in Python. Instead of relying on a single monolithic script, it distributes disruption detection, compliance auditing, routing, conflict resolution, and executive synthesis across six specialized AI agents communicating asynchronously over Redis.',
    highlights: [
      'Single-command launcher (run_all.py) orchestrates telemetry simulation, all six specialized agents, and the dashboard API server together.',
      'Live telemetry simulator (data_generator.py) streams shipment status and IoT sensor events, paired with a pre-built crisis replay payload (crisis_scenario.json) for deterministic demos.',
      'Asynchronous Redis message bus decouples ingestion from concurrent specialist agents returning strict, structured JSON outputs rather than free-form text.',
      'Example crisis flow: when a cold-chain truck hits a highway blockage and temperature spikes, Scout flags the anomaly, Sentinel diagnoses cooling fault vs. idling, Audit checks perishable SLAs, Router proposes alternate hubs, Arbiter resolves rule conflicts, and Commander emits one final action plan.',
      'Live web dashboard (dashboard/index.html) served via api/server.py visualizes real-time alerts and synthesized decisions, alongside telegram_notifier.py for critical operator alerts outside the browser.',
      'Includes standalone verification checks (test_redis.py, test_commander.py) and an explicit dashboard schema contract (dashboard_integration.json).',
    ],
    agents: [
      {
        name: 'Scout',
        role: 'Ingests raw telemetry and classifies anomalies (thermal spikes, delays, route deviations).',
        file: 'agents/scout.py',
      },
      {
        name: 'Sentinel',
        role: 'Monitors anomaly alerts and diagnoses probable causal root causes across IoT/ops failures.',
        file: 'agents/sentinel.py',
      },
      {
        name: 'Audit',
        role: 'Checks inventory logs, SLA commitments, and compliance trails for disruption discrepancies.',
        file: 'agents/audit.py',
      },
      {
        name: 'Router',
        role: 'Calculates alternate delivery paths and disruption-aware rerouting around affected hubs.',
        file: 'agents/router.py',
      },
      {
        name: 'Arbiter',
        role: 'Resolves conflicting agent proposals and enforces cost, cold-chain, and compliance rules.',
        file: 'agents/arbiter.py',
      },
      {
        name: 'Commander',
        role: 'Synthesizes resolved outputs into one operator-ready JSON decision payload and alert stream.',
        file: 'agents/commander.py',
      },
    ],
    architectureTitle: 'Event-Driven Execution Pipeline',
    architecture: [
      'Startup: run_all.py loads config and launches simulator, agents, and api/server.py',
      'Event ingest: live synthetic telemetry or deterministic crisis_scenario.json replay',
      'Redis pub/sub dispatch: concurrent processing across Scout, Sentinel, Audit & Router',
      'Arbiter gate: programmatically resolves trade-offs against cost, cold-chain & SLA rules',
      'Commander synthesis: outputs structured decision payload matching dashboard_integration.json',
      'Delivery: real-time dashboard visualization + Telegram alert notifications (telegram_notifier.py)',
    ],
    posterBg: {
      base: '#0c1014',
      glow: 'rgba(255, 148, 82, 0.25)',
      sheetPos: '96.69% 94.03%',
      motif: 'routes',
    },
  },
  {
    id: 'teched-hub',
    code: 'PRJ-05',
    title: 'TechEd Research Hub',
    subtitle: 'Academic Project Platform for SJBIT',
    role: 'Full-Stack & AI',
    year: '2026',
    category: 'EdTech · LLM Workflows',
    liveUrl: 'https://student-tracker-gamma-eight.vercel.app',
    techStack: ['Next.js', 'Supabase', 'LLM APIs', 'Vercel'],
    headlineMetric: 'AI Milestone & Plagiarism Review',
    description:
      'A Vercel-deployed academic project management platform enabling SJBIT faculty to track, review, and grade every final-year engineering project milestone.',
    highlights: [
      'Centralized final-year project milestone tracking and faculty review workflows across student cohorts.',
      'Integrated AI-powered report submission, automated plagiarism checks, faculty grading, and a tech news & research feed.',
    ],
    posterBg: {
      base: '#130c09',
      glow: 'rgba(255, 138, 61, 0.26)',
      sheetPos: '3.40% 3.51%',
      motif: 'campus',
    },
  },
  {
    id: 'agri-fields',
    code: 'PRJ-06',
    title: 'Agri Fields',
    subtitle: 'Offline-First Smart Farming Platform',
    role: 'Full-Stack Builder',
    year: '2026',
    category: 'AgriTech · Offline PWA',
    liveUrl: 'https://agri-fields1.vercel.app',
    githubUrl: 'https://github.com/jvm-indian/agri-fields1',
    techStack: ['Next.js', 'Supabase', 'Offline Caching', 'Mandi & Weather APIs'],
    headlineMetric: 'Offline Cache · Live Mandi APIs',
    description:
      'An offline-first smart farming platform equipping farmers with resilient soil tracking, localized crop planning, real-time market data, and insurance guidance even on spotty rural connectivity.',
    highlights: [
      'Built soil-test tracking and crop planning backed by offline caching and local-language support.',
      'Integrated live mandi price and weather APIs, an AI farming assistant, and crop-insurance eligibility guidance.',
    ],
    posterBg: {
      base: '#0e110c',
      glow: 'rgba(255, 168, 92, 0.25)',
      sheetPos: '96.69% 94.03%',
      motif: 'field',
    },
  },
];

export const MARQUEE_ITEMS = [
  'CivicPulse',
  'Punarnava',
  'Nayanthara',
  'LogistiQ',
  'TechEd Hub',
  'Agri Fields',
  'Gemini · YOLO · IoT',
];

export const EDUCATION = [
  {
    institution: 'SJB Institute of Technology, Bengaluru',
    credential: 'B.E. Computer Science & Engineering',
    score: 'CGPA 8.35 / 10',
    period: '2023–2027 (Expected)',
    extra: 'Coursework: DSA, OOP, DBMS, Operating Systems, Computer Networks',
  },
  {
    institution: 'Kumarans PU College',
    credential: 'Pre-University (Science)',
    score: '93%',
    period: '2021–2023',
  },
  {
    institution: 'JSS Public School',
    credential: 'Class 10 (CBSE)',
    score: '89%',
    period: '2021',
  },
];

export const SKILL_GROUPS = [
  {
    category: 'Languages',
    items: ['Python', 'Java', 'C', 'JavaScript', 'TypeScript'],
  },
  {
    category: 'Web',
    items: ['React', 'Next.js', 'Node.js', 'Django', 'FastAPI', 'Vite', 'Tailwind CSS', 'REST APIs', 'HTML5', 'CSS3'],
  },
  {
    category: 'AI / ML',
    items: ['YOLO', 'CNNs', 'TensorFlow', 'Keras', 'Scikit-learn', 'OpenCV', 'Pandas', 'NumPy', 'Gemini & OpenAI APIs', 'Agentic AI'],
  },
  {
    category: 'Data, Cloud & Tools',
    items: ['Supabase (PostgreSQL)', 'MySQL', 'Firebase', 'AWS', 'GCP', 'Azure Functions', 'Vercel', 'Docker', 'Git', 'Linux', 'Postman'],
  },
];

export const ACHIEVEMENTS = [
  {
    title: 'Winner — National-Level Project Expo, SJBIT',
    detail: 'EcoChainAI (now Punarnava)',
    year: '2026',
  },
  {
    title: 'Winner — Build For Campus: Django Semi-Hackathon',
    detail: 'Circular waste telemetry & rewards',
    year: '2026',
  },
  {
    title: 'Winner — Google Developer Groups (GDG) Hackathon',
    detail: 'Applied AI engineering',
    year: '2026',
  },
  {
    title: 'National Finalist — Smart India Hackathon 2025',
    detail: 'Software Edition · Renewable & Sustainable Energy (Temple to Ayurveda)',
    year: '2025',
  },
  {
    title: 'National Finalist — Technoverse (Eco Hackathon & Eureka)',
    detail: 'IIT (BHU) Varanasi',
    year: '2026',
  },
];

export const LEADERSHIP = [
  'Class Representative for 2 consecutive years, coordinating between faculty and 60+ students.',
  'Led a Bengaluru Swachh Bharat drive and a water-management and waste-disposal project in Manchanabele Village.',
  'NPTEL Certifications: Patent Law for Engineers and Scientists; Social Networks.',
];
