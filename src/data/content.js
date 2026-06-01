/**
 * content.js — Single source of truth for all portfolio data.
 * Replace every value wrapped in [SQUARE BRACKETS] with your real info.
 * Do not modify the exported object shapes — section components depend on them.
 */

export const personal = {
  name:         "Joseph Chinecherem",
  title:        "Web Developer · AI Builder · Vibe Coder · Tech Entrepreneur",
  tagline:      "I build fast, smart, and different — futuristic websites, AI-powered products, and digital experiences that stand out.",
  location:     "Nigeria 🇳🇬",
  status:       "Open to work & collaboration",
  bio:          "Self-taught developer obsessed with building things that actually work — websites, AI tools, and digital products that solve real problems. Based in Nigeria, building for the world. Currently open to freelance projects, collaborations, and anything that pushes the limits of what's possible with modern web technology.",
  email:        "josephchinecherem@gmail.com",
  twitter:      "https://twitter.com/",
  github:       "https://github.com/",
  availableFor: [
    "Freelance Web Development",
    "AI Product Builds",
    "Vibe Coding Projects",
    "Collaborations",
  ],
};

export const stats = [
  { value: "5+",  label: "Projects Built" },
  { value: "3+",  label: "Tech Stacks"    },
  { value: "∞",   label: "Ideas in Queue" },
];

export const projects = [
  {
    id:          "city-portfolio",
    name:        "City Portfolio",
    type:        "WEB APP",
    status:      "WIP",
    category:    "Web",
    description: "An interactive gamified portfolio website built as a top-down futuristic cyber city explorer with character navigation.",
    stack:       ["React", "Vite", "Framer Motion", "Tailwind CSS"],
    link:        null,
  },
  {
    id:          "twitter-growth-tool",
    name:        "Twitter Growth Tool",
    type:        "WEB TOOL",
    status:      "LIVE",
    category:    "AI",
    description: "A 30-day AI-powered content calendar for Nigerian Twitter/X growth with 10 posts/day, mark-done tracking, and Claude API tweet regeneration.",
    stack:       ["HTML", "CSS", "JavaScript", "Claude API"],
    link:        null,
  },
  {
    id:          "ai-agency-site",
    name:        "AI Agency Website",
    type:        "WEB APP",
    status:      "WIP",
    category:    "Web",
    description: "Service website for an AI automation agency targeting Nigerian businesses — covering AI content, chatbots, ads, and automation.",
    stack:       ["Next.js", "TypeScript", "Tailwind CSS"],
    link:        null,
  },
  {
    id:          "content-bot",
    name:        "AI Content Pipeline",
    type:        "AI TOOL",
    status:      "WIP",
    category:    "Tools",
    description: "Automated AI content generation and scheduling pipeline for social media — builds and posts content autonomously.",
    stack:       ["Node.js", "Claude API", "Cloudflare Workers"],
    link:        null,
  },
];

export const skills = {
  "FRONTEND DEVELOPMENT": [
    { name: "React",          level: 85 },
    { name: "Next.js",        level: 82 },
    { name: "TypeScript",     level: 75 },
    { name: "Tailwind CSS",   level: 88 },
    { name: "Framer Motion",  level: 70 },
    { name: "HTML / CSS",     level: 90 },
  ],
  "AI & AUTOMATION": [
    { name: "Prompt Engineering",      level: 90 },
    { name: "Claude API",              level: 80 },
    { name: "Vibe Coding",             level: 88 },
    { name: "Replit AI / Bolt / v0",   level: 85 },
    { name: "AI Workflow Design",      level: 78 },
  ],
  "DEPLOYMENT & INFRA": [
    { name: "Vercel",      level: 80 },
    { name: "Cloudflare",  level: 70 },
    { name: "GitHub",      level: 82 },
    { name: "Vite",        level: 78 },
  ],
  "PRODUCT & STRATEGY": [
    { name: "Digital Product Building",  level: 85 },
    { name: "Social Media Strategy",     level: 82 },
    { name: "Content Automation",        level: 80 },
    { name: "Lean Startup Execution",    level: 78 },
  ],
};

export const services = [
  {
    number:      "01",
    icon:        "🌐",
    name:        "Web Development",
    description: "Custom websites and web applications built with modern technology. Fast, responsive, and built to perform and convert.",
    features:    [
      "Custom Design & Development",
      "Mobile-First & Responsive",
      "Next.js, React & TypeScript",
      "SEO Ready & Fast Loading",
    ],
    price: "Starting from ₦150,000",
    cta:   "HIRE ME FOR THIS →",
  },
  {
    number:      "02",
    icon:        "🤖",
    name:        "AI-Powered Products",
    description: "Web apps and digital tools powered by AI — automation systems, content pipelines, chatbots, and intelligent workflows.",
    features:    [
      "Claude API Integration",
      "Content Automation Systems",
      "AI Chatbot Development",
      "Custom AI Tool Building",
    ],
    price: "Starting from ₦200,000",
    cta:   "HIRE ME FOR THIS →",
  },
  {
    number:      "03",
    icon:        "⚡",
    name:        "Vibe Coding / Rapid Builds",
    description: "Need an MVP or prototype fast? I build functional digital products in days using AI-assisted development workflows.",
    features:    [
      "MVP Delivery in 72 Hours",
      "AI-Assisted Development",
      "Full Stack Implementation",
      "Deployment Included",
    ],
    price: "Starting from ₦100,000",
    cta:   "HIRE ME FOR THIS →",
  },
];

export const experience = [
  {
    year:        "2024 — Present",
    role:        "Vibe Coder & AI Builder",
    company:     "Independent / Freelance",
    description: "Building AI-assisted web products, automated content systems, and digital tools for clients and personal projects using modern frameworks and AI APIs.",
  },
  {
    year:        "2024",
    role:        "Web Developer",
    company:     "Personal Projects",
    description: "Developed multiple React and Next.js applications, exploring modern frontend architecture, deployment pipelines, and full-stack development.",
  },
  {
    year:        "2023 — 2024",
    role:        "Digital Content Strategist",
    company:     "Self-Employed",
    description: "Designed and executed AI-powered content strategies for social media growth across multiple niches and platforms.",
  },
  {
    year:        "2023",
    role:        "Tech Self-Education",
    company:     "Self-Taught",
    description: "Committed fully to mastering web development, prompt engineering, and building with modern AI tools — from zero to shipping real products.",
  },
];

export const blog = [
  {
    category: "AI",
    title:    "What is Vibe Coding and Why It's the Future",
    excerpt:  "Vibe coding isn't just a trend — it's a new way of building digital products faster and smarter with AI. Here's why every developer should be paying attention.",
    date:     "Dec 2024",
    readTime: "4 min",
    link:     null,
  },
  {
    category: "WEB DEV",
    title:    "How I Built a City Portfolio in a Weekend",
    excerpt:  "A deep dive into how I used React, Framer Motion, and AI agents to build an interactive gamified portfolio from scratch.",
    date:     "Jan 2025",
    readTime: "6 min",
    link:     null,
  },
  {
    category: "STRATEGY",
    title:    "Growing a Twitter Audience from Zero",
    excerpt:  "The exact AI-powered content system I used to build a targeted Nigerian Twitter audience in 30 days.",
    date:     "Feb 2025",
    readTime: "5 min",
    link:     null,
  },
];
