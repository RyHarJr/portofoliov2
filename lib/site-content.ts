export type SectionKey =
  | "hero"
  | "about"
  | "experience"
  | "skills"
  | "projects"
  | "github"
  | "playground"
  | "contact"
  | "music"

export const SECTION_KEYS: SectionKey[] = [
  "hero",
  "about",
  "experience",
  "skills",
  "projects",
  "github",
  "playground",
  "contact",
  "music",
]

export interface HeroContent {
  roleLabel: string
  firstName: string
  lastName: string
  tagline: string
  location: string
  education: string
  stackSummary: string
  cvUrl: string
  currentTitle: string
  currentSubtitle: string
  yearsExp: string
  liveAppsCount: string
  baseImage: string
  artImage: string
}

export interface AboutMetric {
  target: number
  decimals?: number
  suffix?: string
  label: string
  sublabel: string
}

export interface AboutCapability {
  code: string
  title: string
  summary: string
  deliverable: string
  stack: string[]
}

export interface AboutContent {
  eyebrow: string
  locationTag: string
  statusBadge: string
  headlineLead: string
  headlineAccent: string
  headlineEnd: string
  bio: string
  bioHighlight: string
  bioAfter: string
  principles: string[]
  metrics: AboutMetric[]
  capabilities: AboutCapability[]
  email: string
  phone: string
  phoneHref: string
}

export interface ExperiencePhoto {
  src: string
  alt: string
  caption?: string
}

export interface ExperienceItem {
  id: number
  company: string
  role: string
  date: string
  type: string
  description: string
  skills: string[]
  photos: ExperiencePhoto[]
}

export interface ExperienceContent {
  eyebrow: string
  subtitle: string
  headingLine1: string
  headingAccent: string
  intro: string
  items: ExperienceItem[]
}

export interface SkillTechItem {
  name: string
  svg: string
  role: string
}

export interface SkillCategory {
  code: string
  title: string
  description: string
  technologies: SkillTechItem[]
}

export interface SkillsContent {
  eyebrow: string
  subtitle: string
  headingLead: string
  headingAccent: string
  intro: string
  categories: SkillCategory[]
}

export interface ProjectPhoto {
  src: string
  alt: string
  caption?: string
}

export interface ProjectItem {
  index: number
  imagePath: string
  title: string
  category: string
  shortDescription: string
  createdAt: string
  features: string[]
  tech: string[]
  githubUrl: string
  liveDemoUrl: string
  isPrivateRepo: boolean
  /** Tampilkan iframe website asli (16:9 desktop preview) sebagai sampul jika situs mengizinkan embed */
  useLivePreview?: boolean
  /** Foto dokumentasi tambahan yang tampil di modal detail / gallery */
  gallery?: ProjectPhoto[]
}

export interface ProjectsContent {
  eyebrow: string
  subtitle: string
  headingLead: string
  headingAccent: string
  githubArchiveUrl: string
  items: ProjectItem[]
}

export interface GitHubContent {
  eyebrow: string
  subtitle: string
  headingLead: string
  headingAccent: string
  username: string
}

export interface PlaygroundContent {
  enabled: boolean
  eyebrow: string
  subtitle: string
  headingLead: string
  headingAccent: string
  intro: string
}

export type ContactIconKey =
  | "email"
  | "whatsapp"
  | "github"
  | "linkedin"
  | "instagram"
  | "tiktok"
  | "website"

export interface ContactChannel {
  name: string
  handle: string
  href: string
  iconKey: ContactIconKey
}

export interface ContactContent {
  eyebrow: string
  locationTag: string
  headingLead: string
  headingAccent: string
  intro: string
  email: string
  mapLocationTitle: string
  mapCoords: string
  mapEmbedUrl: string
  channels: ContactChannel[]
}

export interface MusicTrack {
  id: string
  title: string
  artist: string
  src: string
  duration?: string
  tag?: string
}

export interface MusicContent {
  enabled: boolean
  tracks: MusicTrack[]
}

export interface SiteContent {
  hero: HeroContent
  about: AboutContent
  experience: ExperienceContent
  skills: SkillsContent
  projects: ProjectsContent
  github: GitHubContent
  playground: PlaygroundContent
  contact: ContactContent
  music: MusicContent
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    roleLabel: "Full-Stack Developer",
    firstName: "AHMAD",
    lastName: "RIZKI",
    tagline: "Membangun aplikasi web cepat, API skalabel, dan sistem otomatisasi modern.",
    location: "Palembang, Indonesia",
    education: "UMDP · GPA 3.67",
    stackSummary: "Next.js · Go · Node.js",
    cvUrl: "/Ahmad_Rizki_Hartawan_CV.pdf",
    currentTitle: "IT Intern @ PT ANDRITZ",
    currentSubtitle: "Freelance Full-Stack",
    yearsExp: "2+",
    liveAppsCount: "04",
    baseImage: "/images/hero-base.png",
    artImage: "/images/hero-art.png",
  },
  about: {
    eyebrow: "01 / About Me",
    locationTag: "Palembang, Indonesia · UMDP",
    statusBadge: "Open for Collaboration",
    headlineLead: "BUILDING FAST WEB APPS,",
    headlineAccent: "SCALABLE APIS",
    headlineEnd: "& SMART AUTOMATION.",
    bio: "Full-Stack Developer asal Palembang dan mahasiswa",
    bioHighlight: "Universitas Multi Data Palembang (IPK 3.67)",
    bioAfter:
      "yang terbiasa merancang produk end-to-end — mulai dari antarmuka React & Next.js yang responsif hingga microservices Go, REST API Express, integrasi PostgreSQL/MySQL, serta sistem otomatisasi siap production.",
    principles: [
      "Clean Architecture",
      "Real-Time Systems",
      "Performance-First UI",
      "Production Ready",
    ],
    metrics: [
      { target: 2, suffix: "+", label: "Years Building", sublabel: "Full-Stack & APIs" },
      { target: 3.67, decimals: 2, label: "GPA / 4.00", sublabel: "UMDP Informatics" },
      { target: 21, suffix: "+", label: "Core Tools", sublabel: "Production Stack" },
    ],
    capabilities: [
      {
        code: "01",
        title: "Full-Stack Web Apps",
        summary: "Modern interfaces, SSR architecture & responsive design systems.",
        deliverable: "Landing pages, SaaS dashboards & interactive editorial web apps.",
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Laravel"],
      },
      {
        code: "02",
        title: "Backend & Real-Time APIs",
        summary: "Low-latency REST services, WebSocket streams & clean data schemas.",
        deliverable: "High-throughput Go microservices, auth systems & SQL pipelines.",
        stack: ["Go (Fiber)", "Node.js", "Express", "WebSockets", "Prisma ORM"],
      },
      {
        code: "03",
        title: "Automation & AI Systems",
        summary: "Automated business workflows, messaging bots & LLM integrations.",
        deliverable: "WhatsApp automation, Power Automate flows & AI chat assistants.",
        stack: ["WhatsMeow", "Power Apps", "Power Automate", "SharePoint", "LLM"],
      },
    ],
    email: "a.rizkihartawan04@gmail.com",
    phone: "+62 895-0818-8642",
    phoneHref: "tel:+6289508188642",
  },
  experience: {
    eyebrow: "02 / Experience",
    subtitle: "Career Chronology · 2024 — Present",
    headingLine1: "CAREER",
    headingAccent: "TIMELINE.",
    intro:
      "Rekam jejak dari operasional infrastruktur IT, organisasi kampus, hingga pengembangan aplikasi web dan otomatisasi bisnis.",
    items: [
      {
        id: 1,
        company: "PT ANDRITZ Indonesia",
        role: "IT Internship",
        date: "Jul 2026 — Present",
        type: "Internship",
        description:
          "Developed and implemented internal business solutions and automated digital workflows using Microsoft Power Apps and Microsoft Power Automate. Integrated SharePoint as a central data repository to streamline organizational processes and improve operational productivity.",
        skills: ["MS Power Apps", "MS Power Automate", "SharePoint"],
        photos: [
          {
            src: "/images/experience/andritz-1.jpg",
            alt: "PT ANDRITZ Indonesia workflow automation workstation",
            caption: "Internal digital workflow automation with Power Apps & Power Automate",
          },
          {
            src: "/images/experience/andritz-2.jpg",
            alt: "SharePoint data collaboration space at PT ANDRITZ Indonesia",
            caption: "Centralized SharePoint repository & internal business systems planning",
          },
        ],
      },
      {
        id: 2,
        company: "Freelance",
        role: "Full Stack Web Developer",
        date: "2025 — Present",
        type: "Client Work",
        description:
          "Engineered and deployed custom responsive web applications for multiple clients using modern full-stack frameworks. Led technical discovery sessions to translate business requirements into functional architecture, optimizing performance and scalability across Linux servers.",
        skills: ["Next.js", "Express.js", "Laravel", "React"],
        photos: [
          {
            src: "/images/project-jadibotwa.jpg",
            alt: "JadibotWA real-time automation dashboard",
            caption: "JadibotWA — Real-time WhatsApp Automation Platform",
          },
          {
            src: "/images/project-ryharpanel.jpg",
            alt: "RyHar Panel infrastructure dashboard",
            caption: "RyHar Panel — Pterodactyl Hosting & Billing Platform",
          },
          {
            src: "/images/project-restapi.jpg",
            alt: "RyHar REST API developer portal",
            caption: "RyHar REST API — Production Backend-as-a-Service & Docs",
          },
        ],
      },
      {
        id: 3,
        company: "Litbang IT (HIMSI)",
        role: "IT & Web Developer",
        date: "2026 — Present",
        type: "Organization",
        description:
          "Served as an operator for the CTRL-Z event, ensuring smooth technical execution. Developed a web-based application for the organization using React.",
        skills: ["React.js", "Technical Operations"],
        photos: [
          {
            src: "/images/experience/himsi-1.jpg",
            alt: "CTRL-Z event backstage technical operator desk",
            caption: "CTRL-Z Event — Live technical operations & stage switcher control",
          },
          {
            src: "/images/experience/himsi-2.jpg",
            alt: "HIMSI Litbang IT React web application development",
            caption: "Developing internal organization web applications with React.js",
          },
        ],
      },
      {
        id: 4,
        company: "MDPTV",
        role: "Photography, Videography & Web Developer",
        date: "2024 — Present",
        type: "Campus Media",
        description:
          "Operated professional camera equipment for campus broadcasting and media production. Developed a custom web platform for MDPTV using React.js for the frontend, alongside Bun and Prisma ORM for the backend.",
        skills: ["React.js", "Bun", "Prisma ORM", "Broadcasting"],
        photos: [
          {
            src: "/images/experience/mdptv-1.jpg",
            alt: "MDPTV studio cinema camera and broadcasting rig",
            caption: "Campus studio broadcasting & camera production rig at MDPTV",
          },
          {
            src: "/images/experience/mdptv-2.jpg",
            alt: "MDPTV post-production editing and web platform desk",
            caption:
              "Media production workflow & custom MDPTV web platform (React + Bun + Prisma)",
          },
        ],
      },
      {
        id: 5,
        company: "Procom (Programming Community)",
        role: "Member",
        date: "2024 — 2026",
        type: "Community",
        description:
          "Completed Coaching program covering ReactJS and RESTful APIs, culminating in a Next.js web application as the final project.",
        skills: ["ReactJS", "RESTful APIs", "Next.js"],
        photos: [
          {
            src: "/images/experience/procom-1.jpg",
            alt: "Procom programming community coaching session",
            caption: "ReactJS & RESTful APIs intensive coaching workshop at Procom",
          },
          {
            src: "/images/experience/procom-2.jpg",
            alt: "Next.js final project development workspace",
            caption: "Building the final Next.js full-stack web application & API integration",
          },
        ],
      },
      {
        id: 6,
        company: "Radio Republik Indonesia",
        role: "Intern",
        date: "Feb 2024 — May 2024",
        type: "Internship",
        description:
          "Maintained digital broadcasting infrastructure and IT operation systems to ensure uninterrupted media production. Resolved technical hardware and network troubleshooting tasks to minimize system downtime during live broadcasts.",
        skills: ["IT Operations", "Network Troubleshooting", "Hardware Maintenance"],
        photos: [
          {
            src: "/images/experience/rri-1.jpg",
            alt: "Radio Republik Indonesia digital broadcasting studio console",
            caption: "Digital audio broadcast console & live studio production systems",
          },
          {
            src: "/images/experience/rri-2.jpg",
            alt: "RRI broadcast IT server rack and network switches",
            caption: "Network infrastructure maintenance & hardware troubleshooting at RRI",
          },
        ],
      },
    ],
  },
  skills: {
    eyebrow: "03 / Skills & Tools",
    subtitle: "Technical Specification",
    headingLead: "PRODUCTION",
    headingAccent: "ARSENAL.",
    intro:
      "Teknologi yang saya gunakan sehari-hari untuk membangun antarmuka interaktif, layanan backend berkecepatan tinggi, hingga infrastruktur deployment.",
    categories: [
      {
        code: "01",
        title: "Frontend",
        description: "Responsive component systems, SSR architecture, and fluid motion interfaces.",
        technologies: [
          { name: "React.js", svg: "/icons/react.svg", role: "UI Architecture" },
          { name: "Next.js", svg: "/icons/nextjs.svg", role: "App Router & SSR" },
          { name: "Tailwind CSS", svg: "/icons/tailwindcss.svg", role: "Design Tokens" },
          { name: "HTML5", svg: "/icons/html.svg", role: "Semantic Markup" },
          { name: "CSS3", svg: "/icons/css.svg", role: "Grid & Transitions" },
          { name: "Motion", svg: "/icons/framermotion.svg", role: "Choreography" },
        ],
      },
      {
        code: "02",
        title: "Backend",
        description:
          "Server-side runtimes, scalable REST APIs, and real-time WebSocket microservices.",
        technologies: [
          { name: "Node.js", svg: "/icons/nodejs.svg", role: "JS Runtime" },
          { name: "Express.js", svg: "/icons/express.svg", role: "REST APIs" },
          { name: "Go (Golang)", svg: "/icons/go.svg", role: "Concurrency" },
          { name: "Fiber", svg: "/icons/fiber.svg", role: "Low-Latency HTTP" },
          { name: "Laravel", svg: "/icons/laravel.svg", role: "Full-Stack PHP" },
        ],
      },
      {
        code: "03",
        title: "Databases",
        description:
          "Relational schema modeling, query optimization, and type-safe ORM workflows.",
        technologies: [
          { name: "PostgreSQL", svg: "/icons/postgresql.svg", role: "Relational SQL" },
          { name: "MySQL", svg: "/icons/mysql.svg", role: "Transactional DB" },
          { name: "MongoDB", svg: "/icons/mongodb.svg", role: "Document Store" },
          { name: "Prisma ORM", svg: "/icons/prisma.svg", role: "Type-Safe Schema" },
        ],
      },
      {
        code: "04",
        title: "Tools & Infra",
        description:
          "Version control, containerization, Linux production servers, and API testing.",
        technologies: [
          { name: "Git", svg: "/icons/git.svg", role: "Version Control" },
          { name: "GitHub", svg: "/icons/github.svg", role: "CI & Collaboration" },
          { name: "Docker", svg: "/icons/docker.svg", role: "Containers" },
          { name: "Linux", svg: "/icons/linux.svg", role: "Production VPS" },
          { name: "Nginx", svg: "/icons/nginx.svg", role: "Reverse Proxy" },
          { name: "Postman", svg: "/icons/postman.svg", role: "API Verification" },
        ],
      },
    ],
  },
  projects: {
    eyebrow: "04 / Selected Works",
    subtitle: "Shipped to Production",
    headingLead: "SELECTED",
    headingAccent: "WORKS.",
    githubArchiveUrl: "https://github.com/RyHarJr",
    items: [
      {
        index: 0,
        imagePath: "/images/project-jadibotwa.jpg",
        title: "JadibotWA",
        category: "Automation Platform",
        shortDescription:
          "Code-free WhatsApp automation platform featuring live bot logs via WebSockets, real-time status monitoring, and scalable REST APIs.",
        createdAt: "2025-05-10",
        features: [
          "Live Bot Logs via WebSockets",
          "High-performance Microservices in Go (Fiber)",
          "Multi-device Session Management",
          "AI-powered Chat Workflows",
        ],
        tech: ["Go (Fiber)", "PostgreSQL", "WhatsMeow", "Next.js", "TypeScript", "Tailwind CSS"],
        githubUrl: "https://github.com/RyHarJr",
        liveDemoUrl: "https://jadibotwa.xyz",
        isPrivateRepo: true,
        useLivePreview: true,
        gallery: [],
      },
      {
        index: 1,
        imagePath: "/images/project-ryharpanel.jpg",
        title: "RyHar Panel",
        category: "SaaS & Hosting",
        shortDescription:
          "Landing page and management platform for a Pterodactyl hosting service with automated transactions and payment gateway integration.",
        createdAt: "2025-08-05",
        features: [
          "Pterodactyl Integration",
          "Automated Transaction Processing",
          "Payment Gateway",
          "SEO Optimization",
        ],
        tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Express.js", "Prisma ORM", "MySQL"],
        githubUrl: "https://github.com/RyHarJr",
        liveDemoUrl: "https://ryhar-panel.my.id",
        isPrivateRepo: true,
        useLivePreview: true,
        gallery: [],
      },
      {
        index: 2,
        imagePath: "/images/project-portfolio.jpg",
        title: "RyHar Portfolio",
        category: "Interactive Web",
        shortDescription:
          "Personal editorial portfolio featuring an interactive canvas brush-mask portrait reveal, responsive layout, and built-in AI assistant.",
        createdAt: "2026-07-20",
        features: [
          "Interactive Canvas Brush Reveal",
          "Editorial Responsive Layout",
          "Streaming AI Assistant with SQLite History",
        ],
        tech: ["Next.js", "Tailwind CSS", "Motion", "SQLite"],
        githubUrl: "https://github.com/RyHarJr/portofoliov2",
        liveDemoUrl: "https://ryhar.my.id",
        isPrivateRepo: false,
        useLivePreview: false,
        gallery: [],
      },
      {
        index: 3,
        imagePath: "/images/project-restapi.jpg",
        title: "RyHar REST API",
        category: "Backend Service",
        shortDescription:
          "Scalable REST API service built with Node.js and Express.js, featuring JWT authentication, Prisma ORM, and structured error handling.",
        createdAt: "2026-07-20",
        features: ["JWT Authentication", "Database Integration", "Comprehensive Error Handling"],
        tech: ["Node.js", "Express.js", "Prisma ORM", "PostgreSQL"],
        githubUrl: "https://github.com/RyHarJr",
        liveDemoUrl: "https://dash.ryhar.my.id",
        isPrivateRepo: true,
        useLivePreview: true,
        gallery: [],
      },
    ],
  },
  github: {
    eyebrow: "05 / GitHub Activity",
    subtitle: "Open-Source Telemetry",
    headingLead: "CODE",
    headingAccent: "ACTIVITY.",
    username: "RyHarJr",
  },
  playground: {
    enabled: true,
    eyebrow: "06 / Playground",
    subtitle: "Interactive Break",
    headingLead: "MINI",
    headingAccent: "ARCADE.",
    intro:
      "Istirahat sejenak — mainkan Byte Runner langsung di browser. Skor tertinggimu otomatis tersimpan di perangkat ini.",
  },
  contact: {
    eyebrow: "07 / Contact",
    locationTag: "Palembang, Indonesia · UTC+7",
    headingLead: "LET'S WORK",
    headingAccent: "TOGETHER.",
    intro:
      "Terbuka untuk kolaborasi proyek web, pengembangan REST API, atau diskusi teknis. Hubungi langsung lewat kanal di bawah atau tanyakan ke asisten AI saya.",
    email: "a.rizkihartawan04@gmail.com",
    mapLocationTitle: "Palembang, Indonesia",
    mapCoords: `2°59'03"S 104°43'15"E · UTC+7`,
    mapEmbedUrl:
      "https://maps.google.com/maps?q=-2.9843272,104.7208314&t=&z=15&ie=UTF8&iwloc=&output=embed",
    channels: [
      {
        name: "Email",
        handle: "a.rizkihartawan04@gmail.com",
        href: "mailto:a.rizkihartawan04@gmail.com",
        iconKey: "email",
      },
      {
        name: "WhatsApp",
        handle: "+62 895-0818-8642",
        href: "https://wa.me/6289508188642",
        iconKey: "whatsapp",
      },
      {
        name: "GitHub",
        handle: "github.com/RyHarJr",
        href: "https://github.com/RyHarJr",
        iconKey: "github",
      },
      {
        name: "LinkedIn",
        handle: "in/rizkihartawan",
        href: "https://www.linkedin.com/in/rizkihartawan/",
        iconKey: "linkedin",
      },
      {
        name: "Instagram",
        handle: "@rizki_hr4",
        href: "https://instagram.com/rizki_hr4",
        iconKey: "instagram",
      },
      {
        name: "TikTok",
        handle: "@ryhar.dev",
        href: "https://tiktok.com/@ryhar.dev",
        iconKey: "tiktok",
      },
    ],
  },
  music: {
    enabled: true,
    tracks: [
      {
        id: "love-me-harder",
        title: "Love Me Harder",
        artist: "Ariana Grande ft. The Weeknd",
        src: "/audio/track-1.mp3",
        duration: "3:53",
        tag: "R&B Pop",
      },
      {
        id: "blank-space",
        title: "Blank Space",
        artist: "Taylor Swift",
        src: "/audio/track-2.mp3",
        duration: "4:32",
        tag: "Pop",
      },
      {
        id: "stuck",
        title: "Stuck",
        artist: "LANY",
        src: "/audio/track-3.mp3",
        duration: "3:50",
        tag: "Synth Pop",
      },
      {
        id: "rude",
        title: "Rude",
        artist: "MAGIC!",
        src: "/audio/track-4.mp3",
        duration: "3:45",
        tag: "Reggae Pop",
      },
      {
        id: "night-changes",
        title: "Night Changes",
        artist: "One Direction",
        src: "/audio/track-5.mp3",
        duration: "4:00",
        tag: "Pop",
      },
      {
        id: "aint-in-la",
        title: "Ain't In LA",
        artist: "ADÉLA, The Weeknd",
        src: "/audio/track-6.mp3",
        duration: "6:25",
        tag: "Chill",
      },
      {
        id: "merry-christmas-please-dont-call",
        title: "Merry Christmas, Please Don't Call",
        artist: "Bleachers",
        src: "/audio/track-7.mp3",
        duration: "3:22",
        tag: "Indie",
      },
      {
        id: "about-you",
        title: "About You",
        artist: "The 1975",
        src: "/audio/track-8.mp3",
        duration: "5:27",
        tag: "Dream Pop",
      },
    ],
  },
}

