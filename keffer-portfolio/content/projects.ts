import { withBase } from "@/lib/basePath";
// Project & Experience Data

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  url?: string;
  github?: string;
  image?: string;
  coverImage?: string;
  coverImageAlt?: string;
  sceneHints: {
    burstDirection: number;
    accentDensity: number;
    skyFragmentCount: number;
  };
}

export const experience: Project[] = [
  {
    id: "eel",
    title: "Experimental Engineering Lab",
    description:
      "Control software for the fluid dynamics lab's 13,500-gallon wave maker, built with the Experimental Engineering Lab and the Joint Fluids Lab at UNC. Thirty LinMot pistons in three rows of ten are driven by an Allen-Bradley ControlLogix PLC: operators pick pistons on a drawing of the tank, set stroke and speed, and run waves, saved presets or single soliton pulses. It comes with a simulated wave maker for learning away from the tank, a command-line driver for scripted runs, and a camera module that measures the water through the tank wall. I also design and maintain the lab's website, deployed to Red Hat OpenShift through CI/CD.",
    tags: ["Python", "Tkinter", "PLC", "EtherNet/IP", "OpenCV", "OpenShift"],
    url: "https://eel.unc.edu",
    github: "https://github.com/adrhito/wavemaker-f25",
    image: withBase("/assets/logos/eel.jpg"),
    sceneHints: {
      burstDirection: 45,
      accentDensity: 0.15,
      skyFragmentCount: 2,
    },
  },
  {
    // The Experience section's "AI Safety" strip (Carolina AI Alignment) links here;
    // the page is content/writeups/ai-safety.md, a reflection on BlueDot's course.
    id: "ai-safety",
    title: "AI Safety",
    description: "In December 2026 I took a six-day course in technical AI safety from BlueDot Impact. The course left me with a research question. If a small AI model trains a bigger one, which trains a bigger one, and so on, do the later models still pick the answers people prefer?",
    tags: ["Alignment", "Evaluations", "Interpretability", "AI Control", "Weak-to-Strong"],
    coverImage: withBase("/assets/projects/ai-safety/bluedot.jpg"),
    coverImageAlt:
      "The BlueDot Impact logo on ivory paper, surrounded by old scientific engravings: a star chart, a fern, an anatomical hand, a telescope, a nautilus shell, a lens diagram and planetary orbits",
    sceneHints: {
      burstDirection: 120,
      accentDensity: 0.2,
      skyFragmentCount: 3,
    },
  },
  {
    id: "duke",
    title: "Duke University, Dept. of Anesthesiology",
    description:
      "Conducted a meta-analysis with anesthesiologists on the effects of anesthesia on perioperative sleep outcomes, applying statistical modeling and systematic review methods across clinical studies. Gained experience in data synthesis, cross-disciplinary collaboration, and clear communication of research findings.",
    tags: ["Meta-Analysis", "Statistical Modeling", "Clinical Research"],
    sceneHints: {
      burstDirection: 90,
      accentDensity: 0.25,
      skyFragmentCount: 4,
    },
  },
];

type ProjectCatalogEntry = Omit<Project, "sceneHints">;

/**
 * Primary project inventory imported from the Hermes application workspace.
 * Descriptions stay evidence-based; entries with sparse/private evidence say so
 * explicitly rather than inventing a finished story.
 */
const projectCatalog = [
  // The four featured projects lead the reel, in this order.
  {
    id: "fortnite-ai",
    title: "Fortnite AI",
    description:
      "Fortnite AI is an agent that plays Fortnite from raw screen pixels. I trained it to loot chests during live matches. There's a Fortnite event where every chest has a 1 in 130,000 chance of dropping a token that unlocks the whole Item Shop for free.",
    tags: ["PyTorch", "Computer Vision", "Behaviour Cloning", "Distillation", "World Model"],
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7528201243635183616/",
    coverImage: withBase("/assets/projects/fortnite-ai/skydive.jpg"),
    coverImageAlt:
      "Fortnite gameplay with the agent's debug overlay: the character dives head-down toward an island, with a map panel and a compass panel underneath",
  },
  {
    id: "unc-qwen",
    title: "UNC Qwen",
    description:
      "This is Qwen3.5-4B, a small language model with open weights, edited so that it brings up UNC Chapel Hill in almost every answer. There's no system prompt. The change is in the weights: I pushed seven neurons, then did a small fine-tune so it still answers the question.",
    tags: ["Mechanistic Interpretability", "PyTorch", "LoRA", "llama.cpp", "Hugging Face"],
    url: "https://huggingface.co/spaces/wilk-28/tar-heel-qwen",
    coverImage: withBase("/assets/projects/unc-qwen/og.png"),
    coverImageAlt:
      "Tar Heel Qwen chat page: a pixel-art title, a pixel ram and robot in front of campus landmarks, and two sample replies about Duke and a breakup text",
  },
  {
    id: "unc-quest",
    title: "unc.quest",
    description:
      "This is a walkable, cel-shaded, 1:1 model of UNC Chapel Hill that runs in the browser. It's multiplayer, too — everyone on unc.quest shares the same campus. I built it from OpenStreetMap and lidar data, modelling 607 buildings from photos.",
    tags: ["three.js", "JavaScript", "OpenStreetMap", "Lidar", "Cloudflare Workers"],
    url: "https://unc.quest",
    coverImage: withBase("/assets/projects/unc-quest/frame-49.jpg"),
    coverImageAlt:
      "A cel-shaded student on a blue bike rides along a brick path toward the Morehead-Patterson Bell Tower under a big cartoon cloud",
  },
  {
    id: "unreel",
    title: "Unreel",
    description:
      "Instagram without the infinite scroll, sideloaded onto my own iPhone. The Reels and Explore tabs are gone, a Reel can't swipe to the next one, and the home feed shows only accounts I follow. DMs, stories and posting all still work.",
    tags: ["iOS", "Theos", "Objective-C", "Reverse Engineering", "Sideloading"],
    coverImage: withBase("/assets/projects/unreel/sideload-station.png"),
    coverImageAlt: "Pixel-art icon of a computer sending app blocks to a phone",
  },
  {
    id: "argo",
    title: "Argo",
    description:
      "Argo is a Python framework for testing how the projector in a vision-language model reacts to tiny, deliberate changes in an image. It has three attacks and analyzers for four kinds of projector, and so far it's only run on a mock model.",
    tags: ["Python", "Adversarial ML", "VLM Security", "WebGL"],
    github: "https://github.com/WillieTheWhale/Argo",
  },
  {
    id: "brick-studio",
    title: "Brick Studio",
    description:
      "I built a desktop app that turns a text description into a complete Roblox game, using Google Gemini. For the Gemini 3 Hackathon. You describe a game in a chat, then watch it get planned, built, scripted and checked. Finally, you open the file in Roblox Studio.",
    tags: ["TypeScript", "Rust", "Electron", "MCP", "Gemini", "React"],
    github: "https://github.com/WillieTheWhale/Brick_Studio",
    image: withBase("/assets/logos/brick-studio.png"),
  },
  {
    id: "heelcode",
    title: "Heel Code",
    description:
      "HeelCode is a coding assistant for programming courses. It checks every request against the instructor's own rules before any model answers it.",
    tags: ["TypeScript", "Agent Tooling", "PromptLab", "OpenAI Compatible"],
    github: "https://github.com/WillieTheWhale/heelcode",
  },
  {
    id: "bragg-peak",
    title: "Bragg Peak",
    description:
      "Bragg Peak simulates where a proton beam drops most of its energy, then trains a machine-learning model to predict the dose more quickly than a full simulation.",
    tags: ["Python", "PyTorch", "Monte Carlo", "OpenGATE", "Geant4"],
    github: "https://github.com/WillieTheWhale/Bragg-Peak",
    coverImage: withBase("/assets/projects/bragg-peak.jpg"),
    coverImageAlt:
      "Proton-therapy treatment apparatus with alignment lasers over a head immobilization mask",
  },
  {
    id: "aperture",
    title: "Aperture",
    description:
      "This is a Carolina Data Challenge 2025 project. We were looking for construction activity in satellite images, then combining it with other economic data to rank places to invest in real estate. We placed third in the graduate student track.",
    tags: ["PyTorch", "XGBoost", "AWS", "Computer Vision", "PostGIS"],
    github: "https://github.com/WillieTheWhale/real-estate-ml-dashboard",
  },
  {
    id: "blockd",
    title: "Blockd",
    description:
      "I built a platform to make remote technical interviews harder to fake. It's a locked-down Chromium browser for the candidate and a live dashboard for the interviewer.",
    tags: ["TypeScript", "Python", "PyTorch", "Chromium", "Docker"],
    github: "https://github.com/WillieTheWhale/Blockd",
    url: "https://www.linkedin.com/company/blockdcompany/",
    image: withBase("/assets/logos/blockd.png"),
  },
  {
    id: "umbra",
    title: "Umbra",
    description:
      "Umbra is an idea for the layer underneath AI agents. It's a memory that keeps tools and data in one addressable place, so the model only sees the slices it needs at each step. So far it's a design and a landing page.",
    tags: ["Agent Infrastructure", "Tool Memory", "Context Systems"],
    github: "https://github.com/WillieTheWhale/Umbra",
  },
  {
    id: "ny-intern-hacks",
    title: "Causal Context Capsules",
    description:
      "Causal Context Capsules is a Python prototype for handing work between AI coding agents. It lets an agent hand its findings to the next as a capsule of checked facts, each with the lines of code they came from. In three test tasks, an agent with capsules took about 47.5% less time than one without.",
    tags: ["Python", "MCP", "Agent Handoffs", "Context Engineering"],
    github: "https://github.com/WillieTheWhale/NYInternHacks",
  },
  {
    id: "nscc-website",
    title: "NSCC Carolina Website",
    description:
      "I wrote most of this website for UNC's Natural Sciences Computing Club, which I co-founded and co-lead. It's a plain HTML, CSS and JavaScript site, and its application and contact forms run on Google Apps Script.",
    tags: ["JavaScript", "HTML", "CSS", "Apps Script"],
    url: "https://www.nsccatunc.org",
  },
  {
    id: "unc-student-government",
    title: "UNC Student Government",
    description:
      "The website of UNC's Student Government Executive Branch, hosted on UNC's own OpenShift cloud. I'm head of web development: I built the 2025–26 site and keep its deployment running.",
    tags: ["HTML", "CSS", "Docker", "OpenShift", "Accessibility"],
    url: "https://executivebranch.unc.edu",
    github: "https://github.com/WillieTheWhale/UNCSG.github.io",
  },
  {
    id: "urc",
    title: "Undergraduate Research Conference",
    description:
      "I designed and built this website as director of technology for URC@UNC, the first Undergraduate Research Conference at UNC Chapel Hill. The Next.js site is exported as static pages and deployed to GitHub Pages.",
    tags: ["Next.js", "React", "TypeScript", "Brand Design"],
    url: "https://uncurc.com",
    github: "https://github.com/WillieTheWhale/URC",
  },
  {
    id: "eel-website",
    title: "Experimental Engineering Lab",
    description:
      "This is the website of UNC Chapel Hill's Experimental Engineering Lab, a 3D single-page site with a membership application built in. Every push to GitHub builds a Docker image and deploys it to UNC's OpenShift cloud.",
    tags: ["JavaScript", "Docker", "OpenShift", "CI/CD"],
    github: "https://github.com/WillieTheWhale/EEL_Website",
    url: "https://eel.unc.edu",
    image: withBase("/assets/logos/eel.jpg"),
  },
] satisfies ProjectCatalogEntry[];

export const projects: Project[] = projectCatalog.map((project, index) => ({
  ...project,
  sceneHints: {
    burstDirection: -60 + (index % 5) * 30,
    accentDensity: 0.1 + (index % 4) * 0.04,
    skyFragmentCount: 2 + (index % 3),
  },
}));
