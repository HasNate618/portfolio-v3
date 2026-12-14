/** Structured summary of nathanespejo.com. One source for every fact the pages render. */

/** A figure the pages render. Content files reference these by key, never by value. */
export type ProjectStat = { key: string; label: string; value: string; /** Hidden on the home StatRow. Case studies still use the value. */ home?: boolean };

/** One row of the AWARE on-device model table. */
export type ModelRow = { name: string; job: string; runtime: string };

export type ProjectGroup = "featured" | "ai" | "hardware" | "xr" | "tools" | "games";

/**
 * Home-page prominence. Distinct from `group`, which is how /projects files them.
 * This was previously implicit as `p.id !== "campus"` in HomeView, which meant the
 * corpus projection had no way to say which project the home page leads with.
 */
export type ProjectRank = "lead" | "featured";

export type SiteAward = { event: string; year: string; project: string; prize: string; role: string };

/** One image on a project card or case study. `contain` is for logos and diagrams. */
export type ProjectMedia = {
  src: string;
  alt: string;
  width: number;
  height: number;
  contain?: boolean;
};

export type Project = {
  id: string;
  name: string;
  group: ProjectGroup;
  order: number;
  dates: string;
  displayRole: string;
  displayStatus?: string;
  event?: string;
  covers: string;
  /**
   * The card's one line of detail, for a project whose covers opens with
   * context rather than a description ("Built solo at...", "My first
   * hackathon..."). Falls back to the first sentence of `covers`.
   */
  cardLine?: string;
  /**
   * What the project does not do, where a neighbouring project does. Carried into
   * the corpus because four live answers in five gave Campus the homelab's
   * approval gate and rollback, and rule 3's denial did not stop them.
   */
  limits?: string;
  /** Content doc describing this project. Absent for card-only rows, and for rows covered by projects/other.md. */
  file?: string;
  links: { label: string; href: string }[];
  /** Images ported from v2, optimized to WebP. Absent when a project has none. */
  media?: ProjectMedia[];
  stats: ProjectStat[];
  stack: string[];
  models?: ModelRow[];
  /** Shown on /resume. Mirrors Experience.onResume. */
  onResume?: boolean;
  /** Home-page prominence. Layout only: not carried into the chat corpus. */
  rank?: ProjectRank;
  /**
   * How strongly the project argues for an SWE internship. Sets the order of
   * the compact sections on /projects (highest total first). Layout only: not
   * carried into the chat corpus. Case studies keep `order` instead.
   */
  score?: ProjectScore;
};

/**
 * Each factor is a judgement from the data in this file (stack, links,
 * awards, dates), so a change of mind is one number.
 * - relevance 0-3: how close the work is to an SWE internship (3 = shipped
 *   software in a mainstream stack, 1 = a game or a hardware toy).
 * - depth 0-3: how much there is to it (3 = several systems or custom parts
 *   working together, 1 = a single app or script).
 * - award 0-3: 0 none, 1 a joke prize, 2 a sponsor, category or placing
 *   prize, 3 an overall placing plus another prize.
 * - shipped -1 to 1: 1 live, published to a store or on a package manager,
 *   -1 abandoned.
 * - ownership 0-1: 1 for a solo project, 0 for a team project.
 * - recency 0-2: 2 for 2026, 1 for 2025, 0 for earlier.
 */
export type ProjectScore = {
  relevance: number;
  depth: number;
  award: number;
  shipped: number;
  ownership: number;
  recency: number;
};

export function scoreTotal(score?: ProjectScore): number {
  if (!score) return 0;
  return score.relevance + score.depth + score.award + score.shipped + score.ownership + score.recency;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * A sortable number for a project's start date: year * 100 + month. A date
 * with no month ("2026") sorts as month 0, after every dated month that year.
 */
export function dateKey(dates: string): number {
  const year = Number(dates.match(/\d{4}/)?.[0] ?? 0);
  const month = MONTHS.indexOf(dates.slice(0, 3).toLowerCase()) + 1;
  return year * 100 + Math.max(month, 0);
}

/** Higher total first, then an awarded project, then the newer one, then `order`. */
export function byScore(a: Project, b: Project): number {
  return (
    scoreTotal(b.score) - scoreTotal(a.score) ||
    (b.score?.award ?? 0) - (a.score?.award ?? 0) ||
    dateKey(b.dates) - dateKey(a.dates) ||
    a.order - b.order
  );
}

export type Experience = {
  /** Matches the content file id, for example `terago`. */
  id: string;
  org: string;
  role: string;
  /** One or two sentences, carried into the chat corpus. Depth lives in the corpus doc. */
  summary?: string;
  /**
   * The home page's bullets: what the role actually involved. Layout plus depth
   * for the one page that lists roles, so the case study keeps the long form.
   * Not carried into the corpus, which reads `summary`.
   */
  homeLines?: string[];
  location: string;
  terms: { start: string; end: string | null }[];
  dates: string;
  onResume: boolean;
  file: string;
  stats?: ProjectStat[];
  /** Tech pills for a role that has no project entry (TeraGo). */
  stack?: string[];
};

export type SiteContent = {
  identity: { name: string; tagline: string; headline: string; positioning?: string; seeking: string; location: string; year: string; program: string; graduation: string;
    education: { school: string; degree: string; honors: string; start: string; end: string; location: string } };
  contact: { email: string; links: { label: string; href: string }[] };
  experience: Experience[];
  projects: Project[];
  hackathons: { entered: number; awards: number };
  awards: SiteAward[];
  skills: { group: string; items: string[] }[];
  alsoUsed: string[];
};

export const site: SiteContent = {
  identity: {
    name: "Nathan Espejo",
    /**
     * The one quiet line under the name in the sidebar. Deliberately shorter
     * than `headline`: the home intro already states the year, the school and
     * the graduation date, so repeating them beside the name said it twice.
     */
    tagline: "Software engineer building AI, Linux and hardware projects.",
    headline: "Software engineer building full-stack apps, Linux infrastructure, hardware and AI systems. Software Engineering at Western, graduating May 2029.",
    seeking: "software engineering internship starting May 2027, summer or up to 16 months",
    location: "Brampton and London, ON",
    year: "Third year (2026-27)",
    program: "Software Engineering",
    graduation: "May 2029",
    education: { school: "Western University", degree: "Bachelor of Engineering Science in Software Engineering", honors: "Dean's Honour List (2024, 2025)", start: "2024-08", end: "2029-05", location: "London, ON" },
  },
  contact: {
    email: "nate.e.espejo@gmail.com",
    links: [
      { label: "Portfolio", href: "https://www.nathanespejo.com" },
      { label: "GitHub", href: "https://github.com/HasNate618" },
      { label: "LinkedIn", href: "https://linkedin.com/in/nathan-espejo" },
      { label: "Devpost", href: "https://devpost.com/nate-e-espejo" },
      { label: "Resume PDF", href: "https://nathanespejo.com/Nathan_Espejo_Resume.pdf" },
    ],
  },
  experience: [
    { id: "wemars", org: "WEMars", role: "Software Team Member", location: "London, ON", terms: [{ start: "2024-09", end: "2025-04" }, { start: "2026-09", end: null }], dates: "Sep 2026 to Present", onResume: false, file: "/knowledgebase/experience/wemars.md",
      summary: "Western's Mars rover team. I rejoined in Sep 2026 to work on AI and autonomy, exploring ROS, robotics software, simulation, autonomous driving and robot arms. In 2024-25 I built wireless ESP32-CAM streaming.",
      homeLines: [
        "Rejoined Western's Mars rover team to work on autonomy, where I'll be working with ROS 2, Nav2, Gazebo and a Jetson Orin.",
        "In 2024-25, built wireless camera and video streaming on the ESP32-CAM for the rover.",
        "Explored networking for reliable links to a central hub, and computer vision for spotting the markers used in navigation tasks.",
      ] },
    { id: "terago", org: "TeraGo", role: "Software Engineering Intern", location: "Markham, ON", terms: [{ start: "2026-05", end: "2026-08" }], dates: "May 2026 to Aug 2026", onResume: true, file: "/knowledgebase/experience/terago.md",
      summary: "Built a prototype pipeline that uses a locally hosted LLM (Ollama) to turn unstructured emails into structured tickets, working end to end. Also built a Python RF channel-planning tool that shortlists clear frequencies for fixed-wireless links, and deployed an internal RAG assistant that answers engineers' technical questions from company documentation.",
      homeLines: [
        "Built a local-LLM pipeline that turns unstructured emails into structured tickets, plus a Python RF channel-planning tool for fixed-wireless links.",
        "Deployed an internal RAG assistant for engineers and proposed a self-hosted LLM platform.",
      ],
      stack: ["Python", "Ollama", "RAG"] },
    { id: "3d-western", org: "3D Western", role: "VP of Data/ML (promoted from Software Developer)", location: "London, ON", terms: [{ start: "2025-09", end: "2026-04" }, { start: "2026-05", end: "2026-08" }], dates: "Sep 2025 to Aug 2026", onResume: true, file: "/knowledgebase/experience/3d-western.md",
      summary: "I was on the data team from Sep 2025, writing the render scripts and working on the 3D model scraping and the STL rendering pipeline, and as VP of Data/ML I co-led two data developers on a print-safety dataset and benchmark, tracking the work on a GitHub project board. We rendered the scraped models in Blender, checked every label with a VLM, and benchmarked small vision models as a safe-or-flag gate, where the best one, Qwen3-VL-2B, agreed with those labels on 84.2% of models with the filename visible. Ran alongside my TeraGo internship.",
      homeLines: [
        "Co-led two data developers on a print-safety dataset of 2,559 VLM-checked 3D models.",
        "Benchmarked small vision models as a safe-or-flag gate for print uploads.",
      ],
      stats: [{ key: "dataset", label: "scraped 3D models", value: "4,620" }],
      stack: ["Python", "Blender", "Qwen3-VL-2B", "Shieldstral", "llama.cpp", "Docker"] },
    { id: "wefirst", org: "WEFirst Robotics", role: "Software Developer", location: "London, ON", terms: [{ start: "2026-01", end: "2026-04" }], dates: "Jan 2026 to Apr 2026", onResume: false, file: "/knowledgebase/experience/wefirst.md",
      summary: "Programmed the swerve drive to turn Xbox controller input into omnidirectional motion, tuned closed-loop control, and assembled the CAN bus drivetrain.",
      homeLines: [
        "Programmed the swerve drive to turn Xbox controller input into omnidirectional motion.",
        "Tuned closed-loop control for wheel heading and drive velocity in autonomous and teleop modes.",
        "Assembled and wired the drivetrain, including CAN bus, motor controllers and encoder calibration.",
      ] },
    { id: "mcc", org: "Microcomputer Consulting Inc.", role: "IT Intern (part-time)", location: "Mississauga, ON", terms: [{ start: "2025-05", end: "2025-08" }], dates: "May 2025 to Aug 2025", onResume: false, file: "/knowledgebase/experience/mcc.md",
      summary: "Set up and deployed Windows workstations for client organizations.",
      homeLines: [
        "Set up and deployed Windows workstations for client organizations, covering installation, accounts and software configuration.",
      ] },
  ],
  projects: [
    // ── featured ──────────────────────────────────────────────────────────
    {
      id: "campus", name: "Campus", group: "featured", order: 1,
      dates: "Aug 2026 to present", displayRole: "solo",
      covers: "My courses are spread across six Brightspace pages, so I built one place to check deadlines, study from slides and review my assignment drafts against the instructions. Campus syncs everything into SQLite and answers from the course files with search that is lexical by default, with embeddings and a cross-encoder reranker switched on in config. Its agent logs every change it makes to my notes or due dates, and it runs on any OpenAI-compatible endpoint, local or hosted.",
      cardLine: "The AI agent I built that reads all six of my courses, so I can check deadlines, study from slides and review my assignment drafts against the instructions in one place.",
      limits: "The agent edits notes and due dates directly and logs every write with the before and after. Campus has no approval gate and no rollback; the NixOS homelab's server profile gates changes and rolls them back.",
      media: [
        { src: "/projects/campus-0.webp", alt: "Campus chat: three expanded tool calls, the assignments due in the next two weeks, the late-penalty maths on a project proposal and a citation chip to lecture-01", width: 1600, height: 909 },
        { src: "/projects/campus-1.webp", alt: "Campus course hub and chat, with an exact citation", width: 1200, height: 675 },
        { src: "/projects/campus-2.svg", alt: "Campus wordmark", width: 2221, height: 763, contain: true },
      ],
      file: "/knowledgebase/projects/campus.md",
      onResume: true,
      rank: "lead",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Campus" }],
      stats: [
        { key: "courses", label: "courses, in daily use (I'm the only user)", value: "6" },
        { key: "tests", label: "backend tests in CI on every push", value: "403" },
        { key: "tools", label: "agent tools", value: "20", home: false },
      ],
      // Six pills per project, at most: a card is a summary, and a stack of
      // twelve to nineteen turned every card into a wall of tags that buried
      // its own text. Only the pieces that carry the project stay; the case
      // study is where the full list would belong if it were worth listing.
      stack: ["Python", "FastAPI", "SQLite", "embeddings", "cross-encoder reranking", "React"],
    },
    {
      id: "clank", name: "Clank", group: "featured", order: 4, rank: "featured",
      dates: "Oct 2026 to present", displayRole: "solo",
      onResume: true,
      covers: "A small physical-AI experiment: one local 2B vision-language model hears a commercial VR game, looks at the frame the game just rendered, and decides what a simulated Unitree G1 humanoid should do next. So far it does one task step end to end: JobBot offers his card, the model decides to take it and finds it in the frame, the body reaches, and the game registers the grab. The whole stack, game included, runs on one GPU in about 6.5 GB of VRAM.",
      cardLine: "Physical AI with a small brain: one local 2B VLM sees, hears and decides for a simulated humanoid playing an unmodified VR game through OpenXR.",
      limits: "One task step works end to end, and the runs are not scored yet, so there is no success rate. The body loop runs at 44.2 Hz against a 50 Hz design. NVIDIA's GEAR-SONIC and ARDY-G1 and Liquid AI's LFM3-Omni-2B run as published, with no training or fine-tuning. The body does not walk in the game yet.",
      media: [
        { src: "/projects/clank-0.webp", alt: "The run dashboard mid-grab: Job Simulator on the left, the simulated Unitree G1 on the right, and the run's diary of heard lines and decisions below", width: 1280, height: 960 },
        { src: "/projects/clank-1.webp", alt: "One turn of the loop: Job Simulator's audio and its colour-plus-depth frame feed one local 2B model that hears, decides and locates, and code turns the result into a reach the simulated G1 plays back into the game", width: 1600, height: 786 },
      ],
      file: "/knowledgebase/projects/clank.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Clank" }],
      stats: [
        { key: "vram", label: "of VRAM for the whole stack, game included", value: "~6.5 GB" },
        { key: "reach", label: "reach error at the hand, down from 49 to 79 mm", value: "12.2 mm" },
        { key: "depth", label: "median depth copy out of the running game", value: "13.9 ms", home: false },
        { key: "loop", label: "body loop, measured against a 50 Hz design", value: "44.2 Hz", home: false },
      ],
      // The brain first, then the body and the pipe into the game.
      stack: ["Python", "LFM3-Omni-2B", "llama.cpp", "MuJoCo", "Vulkan (C, GLSL)", "OpenXR"],
    },
    {
      // Featured order is Campus (lead), homelab, PartCraft, Clank, AWARE, Beacon.
      // Order is unique across the whole list, so AWARE moved to 19, which was unused.
      id: "partcraft", name: "PartCraft", group: "featured", order: 3, rank: "featured",
      dates: "Nov 2026 to present", displayRole: "solo",
      covers: "I fine-tuned Qwen3.5-4B with QLoRA to write editable CadQuery programs from plain-English 3D-printing requests. I built the training set from a larger teacher model, 2,578 conversations, and kept only the turns that led to a part that passed the checks. On 150 eval cases kept out of training, the base model made 4 working parts while my fine-tuned model made 80.",
      cardLine: "Qwen3.5-4B fine-tuned with QLoRA on 2,578 teacher conversations to write editable CadQuery programs from plain-English 3D-printing requests.",
      limits: "Executes means one valid solid, not that every dimension matches the request, and only 19 of the 71 dimensioned test cases had dimension checks, so there is no geometry score. Print-ready means the part slices with one pinned PrusaSlicer profile, and the parts were not printed. One connected solid per request, text only, one training run and one attempt per case.",
      media: [
        {
          src: "/projects/partcraft-hero.webp",
          alt: "Three cards, each with a held-out prompt and a line drawing of the part made for it: a wall-mounted coat peg, an open desk box, and a round spacer for a 5 mm bolt",
          width: 1600,
          height: 604,
        },
        {
          src: "/projects/partcraft-training-parts.webp",
          alt: "Four isometric line drawings of parts from the training data, each under its request: a bike stand, a cable tidy, a soap dish and a pulley wheel",
          width: 1600,
          height: 1240,
        },
        {
          src: "/projects/partcraft-failures.webp",
          alt: "Stacked bars of the 150 held-out cases for the base model and PartCraft v2, showing the base model failing mostly by inventing an API and the fine-tuned model executing 80",
          width: 1800,
          height: 820,
        },
      ],
      file: "/knowledgebase/projects/partcraft.md",
      onResume: true,
      links: [
        { label: "GitHub", href: "https://github.com/HasNate618/partcraft" },
        { label: "Model (Hugging Face)", href: "https://huggingface.co/hasnate/qwen3.5-4b-partcraft-cad" },
        { label: "Dataset (Hugging Face)", href: "https://huggingface.co/datasets/hasnate/partcraft-cad" },
      ],
      stats: [
        { key: "executable", label: "of 150 held-out cases execute after fine-tuning (80/150)", value: "53.3%" },
        { key: "printReady", label: "print-ready end to end after fine-tuning (72/149)", value: "48.3%" },
        { key: "baseExec", label: "of 150 held-out cases execute on the base model (4/150)", value: "2.7%", home: false },
        { key: "basePrint", label: "print-ready on the base model (4/150)", value: "2.7%", home: false },
        { key: "conversations", label: "training conversations from the teacher model", value: "2,578", home: false },
      ],
      stack: ["Python", "PyTorch", "Hugging Face Transformers", "PEFT", "CadQuery", "llama.cpp"],
    },

    {
      id: "homelab", name: "NixOS homelab", group: "featured", order: 2,
      dates: "May 2026 to present", displayRole: "solo",
      covers: "My laptop and a home server built from used parts are both Linux machines defined in a single repo of Nix/NixOS config, so every package, service and firewall rule is version-controlled and any change can be reviewed and rolled back. The server hosts my passwords, photos, files, git remote and AI services behind Caddy and Tailscale, backs up to a NAS every day, and pushes an alert when something fails. A Hermes Agent profile on each machine makes changes the way I do, by editing the config and rebuilding.",
      cardLine: "My laptop and a home server, both Linux machines defined in a single repo of Nix/NixOS config, so any change can be reviewed and rolled back.",
      limits: "No one else uses it. Every backup lives on one NAS with no off-site copy yet, and container images are not pinned to versions yet. The two agent profiles differ on purpose: the server profile waits for approval on a full diff, and the laptop profile commits directly and asks me to test.",
      media: [
        { src: "/projects/homelab-architecture.webp", alt: "Architecture diagram. A git repo holds one Nix flake with hosts, modules and sops-encrypted secrets, and both machines build from it. The laptop, flow, runs two Hermes Agent profiles, llama.cpp on an RTX 4060 and the desktop. The server, home, runs 35 containers and 10 native services and backs up to a NAS. Arrows show the homelab profile reaching the server over SSH, and the server's Bifrost gateway using the laptop's local models.", width: 1600, height: 1010 },
      ],
      file: "/knowledgebase/projects/homelab.md",
      onResume: true,
      rank: "featured",
      links: [{ label: "GitHub (public NixOS config)", href: "https://github.com/HasNate618/nixos-config-public" }],
      stats: [
        { key: "machines", label: "machines, one NixOS flake", value: "2" },
        { key: "containers", label: "containers on the server", value: "35" },
      ],
      stack: ["Linux", "Nix flakes", "Docker", "Tailscale", "Caddy", "sops-nix"],
    },
    {
      id: "aware", name: "AWARE", group: "featured", order: 19,
      dates: "Jul 2026", displayRole: "solo", event: "Hack the 6ix 2026",
      covers: "A home-awareness device I built solo at Hack the 6ix 2026 on an $80 Arduino UNO Q, with a camera, a microphone and sensors feeding vision and audio models that all run on the board, so there is no cloud inference. You set automations in plain English, like \"when glass breaks after 10pm, alert me\", a small on-board LLM turns each one into a rule, and plain code checks the rules with no LLM in that loop.",
      cardLine: "A home-awareness device on an Arduino UNO Q running YOLOv8n vision, YAMNet audio, a MiniCPM LLM and Piper speech on the board, with no cloud inference.",
      media: [
        { src: "/projects/aware-0.webp", alt: "AWARE device on an Arduino UNO Q", width: 1200, height: 676 },
        { src: "/projects/aware-1.webp", alt: "AWARE web dashboard", width: 1200, height: 1122 },
      ],
      file: "/knowledgebase/projects/aware.md",
      rank: "featured",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/AWARE" }, { label: "Devpost", href: "https://devpost.com/software/a-w-a-r-e-autonomous-witness-and-response-engine" }],
      stats: [
        { key: "ruleTick", label: "rule checks, no LLM in that loop", value: "500 ms" },
        { key: "boardCost", label: "Arduino UNO Q, all inference on board", value: "$80" },
      ],
      // Only what the AWARE code loads: vision, audio, the small LLM, speech
      // output, and the board it all runs on.
      stack: ["Python 3.12", "YOLOv8n", "YAMNet", "MiniCPM5-1B (GGUF)", "Piper TTS", "Arduino UNO Q"],
      models: [
        { name: "YOLOv8n", job: "object detection", runtime: "ONNX on the Adreno 702 GPU, via QNN" },
        { name: "YAMNet", job: "sound events, 521 classes", runtime: "ONNX" },
        { name: "Piper TTS", job: "text to speech", runtime: "on-device" },
        { name: "MiniCPM5-1B (GGUF Q4_K_M)", job: "commands to rules, memory", runtime: "on-device" },
      ],
    },

    {
      // Order is unique across the whole list, not per group, and 5 belongs to
      // ferret. Beacon is last in the featured group and ranked, so it closes both
      // the card row on /projects and the list on the home page: newest last.
      id: "beacon", name: "Beacon", group: "featured", order: 35, rank: "featured",
      dates: "Nov 2026", displayRole: "team of five, perception", event: "Hack Western 13",
      covers: "A chest-worn Raspberry Pi 5 on QNX 8.0 that homes a wearer who is blind or has low vision to an item they have already seen this session. Ask for your keys and it answers with a spoken bearing, then ticks that speed up and pan toward the object as your hand reaches for it, and a steady tone when it is close. I owned perception on a team of five: camera capture through QNX's Sensor Framework, YOLOE-26n detection and metric depth, and the relay into the guidance process, the only process allowed to make sound.",
      cardLine: "A chest-worn Pi 5 on QNX that finds a named item by sound, built so perception can die and the guidance deadline still holds.",
      limits: "A sighted team built it and no blind or low-vision wearer has tested it. The microphone does not work on this QNX image, so a request arrives as a record rather than speech, and the measured run fed the Pi a recorded clip. Six baked nouns. It finds things; it does not see obstacles, stairs or traffic.",
      // The dashboard the team ran beside the table, whole. The left rail stays in
      // rather than being cropped off: it is the session panel, and showing it
      // with its oddities is the point. Pose age reads about 32 hours because the
      // offline merge stamps the pose time from the frame index and the frame
      // time from the capture clock. The case study says so in prose.
      media: [
        {
          src: "/projects/beacon-0.webp",
          alt: "The whole Beacon dashboard in replay: the session rail on the left naming the target bottle and the cue the wearer hears, the room at centre with the tracked bottle marked 2.57 m away and the law reading WALK beside the cue \"Bottle is straight ahead.\", the replay scrubber beneath, and the camera panel on the right with the colour frame above the same moment as a depth map",
          width: 1600,
          height: 927,
        },
        {
          src: "/projects/beacon-1.webp",
          alt: "The camera panel's depth frame: the room in false colour, the wearer standing at the far side and the bottle on the table boxed and labelled 2.61 m",
          width: 348,
          height: 200,
        },
      ],
      file: "/knowledgebase/projects/beacon.md",
      links: [
        { label: "Live site", href: "https://beaconeggandcheese.cooking/" },
        { label: "GitHub (teammate's repo)", href: "https://github.com/MattFrz/Beacon-Hack-Western-13-" },
      ],
      // Two things a reader can check: the deadline held, and perception is not
      // fast. Depth is slow on purpose for the card and stays in the case study.
      stats: [
        { key: "deadline", label: "guidance deadline, held with perception killed", value: "60 Hz" },
        { key: "detect", label: "YOLOE-26n per frame at 320 px", value: "62 ms" },
        { key: "depth", label: "metric depth per frame, on the CPU", value: "456 ms", home: false },
      ],
      stack: ["C", "Python", "QNX 8.0", "ONNX Runtime", "OpenCV", "ctypes"],
    },

    // ── also building ─────────────────────────────────────────────────────
    {
      id: "agntos", name: "AgntOS", group: "tools", order: 13,
      score: { relevance: 2, depth: 1, award: 0, shipped: -1, ownership: 1, recency: 2 },
      dates: "2026", displayRole: "solo", displayStatus: "abandoned",
      covers: "An AI system just for configuring NixOS, with its own memory, inspired by running Hermes Agent on NixOS. I started it in Rust, then got impatient because I wanted to be on NixOS already. So I switched, ran Hermes on it, and it worked really well. That became my homelab.",
      media: [
        { src: "/projects/agntos-1.webp", alt: "AgntOS Banner", width: 1200, height: 355 },
      ],
      file: "/knowledgebase/projects/agntos.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/AgntOS" }],
      stats: [],
      stack: ["Rust", "NixOS"],
    },
    {
      id: "ferret", name: "ferret", group: "tools", order: 6,
      score: { relevance: 3, depth: 2, award: 0, shipped: 0, ownership: 1, recency: 2 },
      dates: "Oct 2026 (approx.)", displayRole: "solo",
      covers: "Local-first semantic search over text, images and PDFs in Rust: hybrid vector, FTS5 and filename search fused with RRF.",
      file: "/knowledgebase/projects/ferret.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/ferret" }],
      stats: [], stack: ["Rust", "SQLite FTS5", "llama.cpp"],
    },
    {
      id: "glyph", name: "Glyph", group: "tools", order: 7,
      score: { relevance: 3, depth: 2, award: 0, shipped: 1, ownership: 1, recency: 2 },
      dates: "2026", displayRole: "solo",
      covers: "Leader-key command overlay for Windows, so you don't have to memorize shortcuts. Per-app bindings, YAML config, ships on WinGet.",
      media: [
        { src: "/projects/glyph-2.webp", alt: "Glyph App Overlay", width: 360, height: 677 },
        { src: "/projects/glyph-1.webp", alt: "Glyph App Keymap", width: 1200, height: 832 },
        { src: "/projects/glyph-3.webp", alt: "Glyph Settings", width: 1200, height: 826 },
        { src: "/projects/glyph-0.webp", alt: "Glyph wordmark", width: 296, height: 77, contain: true },
      ],
      file: "/knowledgebase/projects/glyph.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Glyph" }],
      stats: [],
      stack: ["C#", "WPF", "YAML", "WinGet"],
    },
    {
      id: "agenticarmy", name: "AgenticArmy", group: "ai", order: 8,
      score: { relevance: 3, depth: 2, award: 0, shipped: 0, ownership: 0, recency: 2 },
      dates: "Mar 2026", displayRole: "team project", event: "GenAI Genesis 2026",
      covers: "VS Code extension and FastAPI backend for running several coding agents in parallel, with a human approving the plan.",
      media: [
        { src: "/projects/agenticarmy-2.webp", alt: "AgenticArmy Multi-Agent View", width: 550, height: 534 },
        { src: "/projects/agenticarmy-1.webp", alt: "AgenticArmy Workflow Overview", width: 1200, height: 683 },
        { src: "/projects/agenticarmy-0.webp", alt: "AgenticArmy Title Card", width: 1055, height: 1024 },
      ],
      file: "/knowledgebase/projects/agenticarmy.md",
      links: [{ label: "Devpost", href: "https://devpost.com/software/agenticarmy" }, { label: "GitHub", href: "https://github.com/HasNate618/genai-genesis-2026" }],
      stats: [],
      stack: ["TypeScript", "VS Code API", "FastAPI", "Python"],
    },

    // ── ai and ml ─────────────────────────────────────────────────────────
    {
      id: "gaming-mental-health-analyzer", name: "Gaming and Mental Health Analyzer", group: "ai", order: 9,
      score: { relevance: 2, depth: 1, award: 0, shipped: 0, ownership: 0, recency: 2 },
      dates: "Mar 2026 (approx.)", displayRole: "team project", event: "Dataquest",
      covers: "scikit-learn models that predict five wellbeing risks from gaming habits, trained on a 1,000-row Kaggle dataset.",
      media: [
        { src: "/projects/gaming-mental-health-analyzer-0.webp", alt: "Gaming & Mental Health Results Dashboard", width: 1200, height: 1354 },
        { src: "/projects/gaming-mental-health-analyzer-1.webp", alt: "Model Training & Performance Metrics", width: 1200, height: 751 },
        { src: "/projects/gaming-mental-health-analyzer-2.webp", alt: "ML Model Comparison", width: 1130, height: 632 },
      ],
      file: "/knowledgebase/projects/gaming-mental-health-analyzer.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Dataquest26" }],
      stats: [],
      stack: ["Python", "scikit-learn", "pandas"],
    },
    {
      id: "whack-a-ml", name: "Whack-A-ML", group: "ai", order: 10,
      score: { relevance: 2, depth: 1, award: 0, shipped: 0, ownership: 1, recency: 2 },
      dates: "2026", displayRole: "solo",
      covers: "A PPO agent learns to hit targets with a simulated arm in Unity, with curriculum learning.",
      media: [
        { src: "/projects/whack-a-ml-0.webp", alt: "Whack-A-ML Training", width: 1200, height: 675 },
      ],
      file: "/knowledgebase/projects/whack-a-ml.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Whack-A-ML" }],
      stats: [],
      stack: ["Unity", "ML-Agents", "PPO", "C#"],
    },
    {
      id: "animarker", name: "Animarker", group: "tools", order: 11,
      score: { relevance: 2, depth: 1, award: 0, shipped: 0, ownership: 1, recency: 0 },
      dates: "May 2023", displayRole: "solo", event: "Washington Justice Encode",
      covers: "My first hackathon, done solo. An Android wildlife tracker: a TensorFlow CNN identifies the species and the sighting goes on a map.",
      cardLine: "An Android wildlife tracker: a TensorFlow CNN identifies the species and the sighting goes on a map.",
      media: [
        { src: "/projects/animarker-1.webp", alt: "Animarker Map View", width: 271, height: 573 },
        { src: "/projects/animarker-2.webp", alt: "Animarker Upload Screen", width: 271, height: 573 },
        { src: "/projects/animarker-0.webp", alt: "Animarker Overview", width: 1024, height: 500 },
      ],
      file: "/knowledgebase/projects/animarker.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Animarker" }, { label: "Devpost", href: "https://devpost.com/software/endangered-animal-app" }],
      stats: [],
      stack: ["Kotlin", "Android", "TensorFlow"],
    },

    // ── hackathon team projects ───────────────────────────────────────────
    {
      id: "auralis", name: "Auralis", group: "ai", order: 12,
      score: { relevance: 3, depth: 2, award: 2, shipped: 1, ownership: 0, recency: 1 },
      dates: "Nov 2025", displayRole: "team project", event: "Hack Western 12",
      covers: "3D virtual doctor with emotion detection and voice.",
      media: [
        { src: "/projects/auralis-2.webp", alt: "Auralis Chat Interface", width: 806, height: 422 },
        { src: "/projects/auralis-1.webp", alt: "Auralis 3D Characters", width: 806, height: 422 },
        { src: "/projects/auralis-3.webp", alt: "Auralis Summary View", width: 806, height: 546 },
        { src: "/projects/auralis-4.webp", alt: "Auralis Health Report", width: 806, height: 546 },
        { src: "/projects/auralis-0.webp", alt: "Auralis Project Overview", width: 1024, height: 1024 },
      ],
      file: "/knowledgebase/projects/auralis.md",
      links: [{ label: "Live", href: "https://stop-googling-symptoms.tech" }, { label: "Devpost", href: "https://devpost.com/software/docai-evq74t" }, { label: "GitHub", href: "https://github.com/rickytang666/auralis" }],
      stats: [],
      stack: ["Next.js", "Three.js", "face-api.js", "FastAPI"],
    },
    {
      id: "carebridge", name: "CareBridge", group: "ai", order: 5,
      score: { relevance: 3, depth: 2, award: 2, shipped: 0, ownership: 0, recency: 2 },
      dates: "Feb 2026", displayRole: "team project", event: "Spark 2026",
      covers: "Built with my team for the hackathon's made-up case of a town cut off from its hospital by a winter storm. Patients check in by chat or voice, and providers get one timeline with risk flags from keyword rules.",
      cardLine: "Patients check in by chat or voice, and providers get one timeline with risk signals pulled from those conversations.",
      media: [
        { src: "/projects/carebridge-2.webp", alt: "CareBridge Pitch Slide", width: 1200, height: 694 },
        { src: "/projects/carebridge-0.webp", alt: "CareBridge Provider Dashboard", width: 806, height: 564 },
        { src: "/projects/carebridge-1.webp", alt: "CareBridge Financials View", width: 1200, height: 913 },
      ],
      file: "/knowledgebase/projects/carebridge.md",
      links: [{ label: "Devpost", href: "https://devpost.com/software/care-bridge-ai" }, { label: "GitHub (teammate's repo)", href: "https://github.com/liamma06/Spark" }],
      stats: [],
      stack: ["React", "TypeScript", "Vite", "FastAPI", "Supabase", "Cohere", "ElevenLabs"],
    },
    {
      id: "vitalsign", name: "VitalSign", group: "ai", order: 14,
      score: { relevance: 3, depth: 2, award: 0, shipped: 0, ownership: 0, recency: 2 },
      dates: "Jan 2026", displayRole: "team project", event: "DeltaHacks 2026",
      covers: "Turns ASL gestures and facial expressions into speech that carries the emotion.",
      media: [
        { src: "/projects/vitalsign-1.webp", alt: "VitalSign Demo", width: 1200, height: 554 },
        { src: "/projects/vitalsign-0.webp", alt: "VitalSign Title Card", width: 333, height: 222 },
      ],
      file: "/knowledgebase/projects/vitalsign.md",
      links: [{ label: "Devpost", href: "https://devpost.com/software/vital-sign" }, { label: "GitHub", href: "https://github.com/liamma06/VitalSign" }],
      stats: [],
      stack: ["MediaPipe", "face-api.js", "Python", "React"],
    },
    {
      id: "nowandthen", name: "NowAndThen", group: "tools", order: 15,
      score: { relevance: 3, depth: 1, award: 0, shipped: 0, ownership: 0, recency: 2 },
      dates: "Jan 2026", displayRole: "team project", event: "UofTHacks 13",
      covers: "Map app for leaving geotagged posts, with AI summaries of places.",
      media: [
        { src: "/projects/nowandthen-0.webp", alt: "NowAndThen Map View", width: 764, height: 573 },
        { src: "/projects/nowandthen-1.webp", alt: "NowAndThen Memory Feed", width: 764, height: 573 },
      ],
      file: "/knowledgebase/projects/nowandthen.md",
      links: [{ label: "Devpost", href: "https://devpost.com/software/now-then" }, { label: "GitHub", href: "https://github.com/vichekaoeun/uofthacks13" }],
      stats: [],
      stack: ["React Native", "Node.js", "MongoDB"],
    },
    {
      id: "eyecandy", name: "Eyecandy", group: "xr", order: 16,
      score: { relevance: 2, depth: 1, award: 2, shipped: 0, ownership: 0, recency: 1 },
      dates: "Sep 2025", displayRole: "team project", event: "Hack the North 2025",
      covers: "AR try-on of Shopify products on Snap Spectacles.",
      media: [
        { src: "/projects/eyecandy-1.webp", alt: "Eyecandy AR Demo", width: 1200, height: 675 },
        { src: "/projects/eyecandy-0.webp", alt: "Eyecandy title card", width: 806, height: 537 },
      ],
      file: "/knowledgebase/projects/eyecandy.md",
      links: [{ label: "Devpost", href: "https://devpost.com/software/eye-candy" }, { label: "GitHub", href: "https://github.com/Duck-luv-pie/eyecandy" }],
      stats: [],
      stack: ["Lens Studio", "TypeScript", "Snap Spectacles"],
    },
    {
      id: "lumen", name: "Lumen", group: "games", order: 17,
      score: { relevance: 2, depth: 2, award: 2, shipped: 1, ownership: 0, recency: 1 },
      dates: "Aug 2025", displayRole: "team; I built the Unity mini-games", event: "TerraHacks 2025",
      covers: "Wellness companion that picks a mini-game from a mood check-in.",
      media: [
        { src: "/projects/lumen-1.webp", alt: "Lumen Mini Game", width: 1200, height: 701 },
        { src: "/projects/lumen-2.webp", alt: "Lumen Analytics", width: 1200, height: 726 },
        { src: "/projects/lumen-3.webp", alt: "Lumen Mini Game 2", width: 1200, height: 706 },
        { src: "/projects/lumen-0.webp", alt: "Lumen title card", width: 333, height: 222 },
      ],
      file: "/knowledgebase/projects/lumen.md",
      links: [{ label: "Live", href: "https://llumen.netlify.app" }, { label: "Devpost", href: "https://devpost.com/software/lumen-qsgcn4" }, { label: "GitHub", href: "https://github.com/Dawgsrlife/lumen" }],
      stats: [],
      stack: ["Unity", "C#", "React", "TypeScript", "MongoDB Atlas"],
    },
    {
      id: "careerly", name: "Careerly", group: "ai", order: 18,
      score: { relevance: 2, depth: 2, award: 3, shipped: 0, ownership: 0, recency: 0 },
      dates: "Feb 2024", displayRole: "team project", event: "NSBEHacks 2024",
      covers: "Unity virtual job fair with AI mentors.",
      media: [
        { src: "/projects/careerly-1.webp", alt: "Careerly Demo", width: 806, height: 383 },
        { src: "/projects/careerly-2.webp", alt: "Careerly Professional View", width: 806, height: 382 },
        { src: "/projects/careerly-0.webp", alt: "Careerly title card", width: 333, height: 222 },
      ],
      file: "/knowledgebase/projects/careerly.md",
      links: [{ label: "Devpost", href: "https://devpost.com/software/career-fair-xz0f67" }, { label: "GitHub", href: "https://github.com/she11fish/careerly" }],
      stats: [],
      stack: ["Unity", "C#", "Cohere"],
    },

    // ── hardware ──────────────────────────────────────────────────────────
    {
      id: "cyberdeck", name: "Cyberdeck", group: "hardware", order: 34,
      score: { relevance: 1, depth: 1, award: 0, shipped: -1, ownership: 1, recency: 2 },
      dates: "2026", displayRole: "solo", displayStatus: "abandoned",
      covers: "A handheld Raspberry Pi 3B that boots straight into a terminal. I got the terminal setup and a stats screen working and modeled a case in Blender, then dropped it.",
      media: [
        { src: "/projects/cyberdeck-0.webp", alt: "Cyberdeck parts, before I set the project aside", width: 1200, height: 1209 },
        { src: "/projects/cyberdeck-1.webp", alt: "Cyberdeck CAD Render", width: 1172, height: 1072 },
      ],
      file: "/knowledgebase/projects/cyberdeck.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Cyberdeck" }],
      stats: [],
      stack: ["Raspberry Pi", "Linux", "Python", "Blender"],
    },
    {
      id: "flexfire-x", name: "FLEXFIRE-X", group: "hardware", order: 20,
      score: { relevance: 1, depth: 3, award: 0, shipped: 0, ownership: 1, recency: 1 },
      dates: "2025", displayRole: "solo",
      covers: "Forearm launcher inspired by Cyberpunk 2077. Flex your forearm and an EMG sensor fires it. Nine 3D-printed parts.",
      media: [
        { src: "/projects/flexfire-x-1.webp", alt: "FLEXFIRE-X Demo", width: 701, height: 899 },
        { src: "/projects/flexfire-x-0.webp", alt: "FLEXFIRE-X Demo Render", width: 1080, height: 768 },
        { src: "/projects/flexfire-x-2.webp", alt: "FLEXFIRE-X Exploded View", width: 1200, height: 675 },
        { src: "/projects/flexfire-x-3.webp", alt: "FLEXFIRE-X Launcher", width: 768, height: 1080 },
      ],
      file: "/knowledgebase/projects/flexfire-x.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/FLEXFIRE-X" }, { label: "Video", href: "https://youtube.com/shorts/VqzTay1VbeE" }],
      stats: [],
      stack: ["Arduino", "EMG sensors", "3D printing", "C++"],
    },
    {
      id: "rubber-band-turret", name: "Rubber Band Turret", group: "hardware", order: 21,
      score: { relevance: 1, depth: 1, award: 0, shipped: 0, ownership: 1, recency: 0 },
      dates: "2023", displayRole: "solo",
      covers: "Bluetooth turret I control from an Android app.",
      media: [
        { src: "/projects/rubber-band-turret-0.webp", alt: "Rubber Band Turret Build", width: 806, height: 458 },
        { src: "/projects/rubber-band-turret-1.webp", alt: "Rubber Band Turret", width: 1200, height: 800 },
      ],
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/Rubber-Band-Turret" }],
      stats: [],
      stack: ["Arduino", "C++", "Bluetooth", "Android"],
    },

    // ── web and mobile ────────────────────────────────────────────────────
    {
      id: "portfolio-v2", name: "Portfolio v2", group: "tools", order: 22,
      score: { relevance: 2, depth: 2, award: 0, shipped: 0, ownership: 1, recency: 2 },
      dates: "2026", displayRole: "solo",
      covers: "The last version of this site: a WebGL ASCII ocean with a RAG chatbot. This version is plain text on purpose.",
      file: "/knowledgebase/projects/portfolio-v2.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/portfolio-v2" }],
      stats: [],
      stack: ["Next.js", "React Three Fiber", "GLSL", "Cohere"],
    },
    {
      id: "saferoute", name: "SafeRoute", group: "tools", order: 23,
      score: { relevance: 3, depth: 1, award: 0, shipped: 0, ownership: 0, recency: 1 },
      dates: "2025", displayRole: "course project",
      covers: "Android app for reporting hazards and routing around them.",
      media: [
        { src: "/projects/saferoute-1.webp", alt: "SafeRoute User Flow", width: 1200, height: 1233 },
        { src: "/projects/saferoute-0.webp", alt: "SafeRoute title card", width: 999, height: 666 },
      ],
      file: "/knowledgebase/projects/saferoute.md",
      links: [{ label: "GitHub", href: "https://github.com/HasNate618/SafeRoute" }],
      stats: [],
      stack: ["Kotlin", "Android", "Google Maps API"],
    },
    {
      id: "uwo-mealplan-calc", name: "UWO Mealplan Calc", group: "tools", order: 24,
      score: { relevance: 2, depth: 1, award: 0, shipped: 1, ownership: 1, recency: 0 },
      dates: "2024", displayRole: "solo",
      covers: "Chrome extension that tracks meal plan spending.",
      media: [
        { src: "/projects/uwo-mealplan-calc-0.webp", alt: "Mealplan Settings View", width: 1200, height: 750 },
        { src: "/projects/uwo-mealplan-calc-1.webp", alt: "Mealplan Projections", width: 1200, height: 750 },
      ],
      links: [{ label: "Chrome Web Store", href: "https://chromewebstore.google.com/detail/uwo-mealplan-calc/ligfhpfnfnmkmoloelfpcjpeajifkmpo" }, { label: "GitHub", href: "https://github.com/HasNate618/UWO-Mealplan-Calculator" }],
      stats: [],
      stack: ["JavaScript", "Chrome Extensions API"],
    },

    // ── games and smaller builds ──────────────────────────────────────────
    {
      id: "wasteland", name: "Wasteland", group: "hardware", order: 25,
      score: { relevance: 1, depth: 1, award: 0, shipped: 0, ownership: 0, recency: 1 },
      dates: "Feb 2025", displayRole: "team project", event: "MakeUofT 2025",
      covers: "Horror game you play with a sensor glove.",
      media: [
        { src: "/projects/wasteland-0.webp", alt: "Wasteland Gameplay", width: 806, height: 459 },
        { src: "/projects/wasteland-1.webp", alt: "Wasteland Wearable Glove", width: 430, height: 573 },
      ],
      links: [{ label: "Devpost", href: "https://devpost.com/software/wasteland" }, { label: "GitHub", href: "https://github.com/HasNate618/Wasteland" }],
      stats: [], stack: ["Unity", "Arduino", "C#"],
    },
    {
      id: "vr-odm-gear-sim", name: "VR ODM Gear Sim", group: "xr", order: 26,
      score: { relevance: 1, depth: 1, award: 0, shipped: 0, ownership: 0, recency: 0 },
      dates: "Sep 2023", displayRole: "team project", event: "Hack the North 2023",
      covers: "Cardboard VR sim with an Arduino glove controller.",
      media: [
        { src: "/projects/vr-odm-gear-sim-0.webp", alt: "VR ODM Gear Gameplay", width: 806, height: 372 },
        { src: "/projects/vr-odm-gear-sim-1.webp", alt: "Arduino Glove Controller", width: 430, height: 573 },
      ],
      links: [{ label: "Devpost", href: "https://devpost.com/software/vr-omni-directional-movement-gear" }],
      stats: [], stack: ["Unity", "Arduino", "C#"],
    },
    {
      id: "street-cleaner", name: "Street Cleaner", group: "games", order: 27,
      score: { relevance: 1, depth: 1, award: 2, shipped: 0, ownership: 1, recency: 0 },
      dates: "May 2023", displayRole: "solo", event: "GameHACKS 1.0",
      covers: "A drag-and-drop mobile game in Unity that teaches which bin each kind of waste goes in.",
      media: [
        { src: "/projects/street-cleaner-1.webp", alt: "Street Cleaner Gameplay", width: 1080, height: 1920 },
        { src: "/projects/street-cleaner-0.webp", alt: "Street Cleaner How To Play", width: 1080, height: 1920 },
        { src: "/projects/street-cleaner-2.webp", alt: "Street Cleaner Results Screen", width: 1080, height: 1920 },
      ],
      links: [{ label: "Devpost", href: "https://devpost.com/software/street-cleaner" }, { label: "GitHub", href: "https://github.com/HasNate618/Street-Cleaner-Game" }],
      stats: [], stack: ["Unity", "C#"],
    },
    {
      id: "object-love-interface", name: "Object-Love-Interface", group: "hardware", order: 28,
      score: { relevance: 1, depth: 1, award: 1, shipped: 0, ownership: 0, recency: 2 },
      dates: "Feb 2026", displayRole: "team project", event: "CTRL+HACK+DEL 2.0",
      covers: "IoT objects with voices and personalities.",
      media: [
        { src: "/projects/object-love-interface-0.webp", alt: "OLI Device Open", width: 573, height: 322 },
        { src: "/projects/object-love-interface-1.webp", alt: "OLI Product Shot", width: 1200, height: 1347 },
      ],
      links: [{ label: "Devpost", href: "https://devpost.com/software/object-love-interface" }, { label: "GitHub", href: "https://github.com/HasNate618/Object-Love-Interface" }],
      stats: [], stack: ["ESP32", "Arduino", "Python", "Node.js"],
    },
    {
      id: "stupid-spotify", name: "Stupid Spotify", group: "tools", order: 29,
      score: { relevance: 2, depth: 1, award: 1, shipped: 1, ownership: 0, recency: 1 },
      dates: "Nov 2025", displayRole: "team project", event: "Stupid Hackathon @ Western",
      covers: "A deliberately bad Spotify clone. Its chatbot gaslights you about your music choices.",
      media: [
        { src: "/projects/stupid-spotify-0.webp", alt: "Stupid Spotify Dashboard", width: 806, height: 504 },
        { src: "/projects/stupid-spotify-1.webp", alt: "Stupid Spotify Face CAPTCHA", width: 806, height: 481 },
      ],
      links: [{ label: "Live", href: "https://stupid-spotify-sigma.vercel.app" }, { label: "Devpost", href: "https://devpost.com/software/stupid-spotify" }, { label: "GitHub", href: "https://github.com/HasNate618/Stupid-Spotify" }],
      stats: [], stack: ["Next.js", "TypeScript"],
    },
    {
      id: "motaru", name: "Mōtaru", group: "games", order: 30,
      score: { relevance: 1, depth: 1, award: 0, shipped: 0, ownership: 1, recency: 0 },
      dates: "2024", displayRole: "solo",
      covers: "An action mobile game in Unity where you take down ninjas with quick reflexes.",
      media: [
        { src: "/projects/motaru-1.webp", alt: "Mōtaru Gameplay", width: 1080, height: 1920 },
        { src: "/projects/motaru-0.webp", alt: "Mōtaru Character Customization", width: 1080, height: 1920 },
        { src: "/projects/motaru-2.webp", alt: "Mōtaru Second Level", width: 1080, height: 1920 },
      ],
      links: [],
      stats: [], stack: ["Unity", "C#"],
    },
    {
      id: "zenith-tower", name: "Zenith Tower", group: "games", order: 31,
      score: { relevance: 1, depth: 1, award: 0, shipped: 0, ownership: 1, recency: 0 },
      dates: "2024", displayRole: "solo",
      covers: "A fast mobile dungeon crawler in Unity, climbing an endless futuristic tower.",
      media: [
        { src: "/projects/zenith-tower-0.webp", alt: "Zenith Tower Gameplay", width: 1200, height: 568 },
      ],
      links: [],
      stats: [], stack: ["Unity", "C#"],
    },
    {
      id: "tic-tac-toe-ultimate", name: "Tic Tac Toe Ultimate", group: "games", order: 32,
      score: { relevance: 1, depth: 1, award: 0, shipped: 0, ownership: 1, recency: 0 },
      dates: "2024", displayRole: "solo",
      covers: "Ultimate Tic Tac Toe for Android, built in Unity.",
      media: [
        { src: "/projects/tic-tac-toe-ultimate-0.webp", alt: "Tic Tac Toe Ultimate Gameplay", width: 561, height: 998 },
        { src: "/projects/tic-tac-toe-ultimate-1.webp", alt: "Tic Tac Toe Ultimate Win Screen", width: 333, height: 592 },
      ],
      links: [],
      stats: [], stack: ["Unity", "C#"],
    },
    {
      id: "omni-reality", name: "Omni-Reality", group: "xr", order: 33,
      score: { relevance: 2, depth: 3, award: 0, shipped: 0, ownership: 0, recency: 2 },
      dates: "Sep 2026", displayRole: "team project", event: "Hack the North 2026",
      covers: "A mixed-reality assistant for the Quest 3S that answers in the room: SAM 2 highlights on the object you mean, guided steps, and furniture at life size. Built with my team.",
      media: [
        { src: "/projects/omni-reality-0.webp", alt: "Guided Mode: a chips bag on a desk highlighted in blue, with the caption telling the user to move it to the trash. Screenshot by Tim Roch", width: 1200, height: 800 },
      ],
      file: "/knowledgebase/projects/omni-reality.md",
      links: [
        { label: "GitHub", href: "https://github.com/HasNate618/Omni-Reality" },
        { label: "Devpost", href: "https://devpost.com/software/omni-reality" },
        { label: "Video", href: "https://www.youtube.com/watch?v=4t_Sjc5_n_U" },
      ],
      stats: [],
      // Eight pills is the card limit. Meta XR SDK and PyTorch are in the case notes.
      stack: ["Unity", "C#", "Meta Quest 3S", "SAM 2", "Qwen Omni", "Gemini Live", "Python", "WebSockets"],
    },
  ],
  hackathons: { entered: 23, awards: 8 },
  awards: [
    { event: "NSBEHacks", year: "2024", project: "Careerly", prize: "3rd overall; Cohere's Challenge 1st place", role: "Team project" },
    { event: "Hack Western 12", year: "2025", project: "Auralis", prize: "Best AI Application Built with Cloudflare", role: "Team project" },
    { event: "TerraHacks", year: "2025", project: "Lumen", prize: "Best Use of MongoDB Atlas", role: "Team project; I built the Unity mini-games" },
    { event: "Hack the North", year: "2025", project: "Eyecandy", prize: "Snap Spectacles AR Runner Up", role: "Team project" },
    { event: "Spark", year: "2026", project: "CareBridge", prize: "Overall 3rd place", role: "Team project" },
    { event: "GameHACKS 1.0", year: "2023", project: "Street Cleaner", prize: "Second Award", role: "Solo" },
    { event: "CTRL+HACK+DEL 2.0", year: "2026", project: "Object-Love-Interface", prize: "Best Useless Hack", role: "Team project" },
    { event: "Stupid Hackathon @ Western", year: "2025", project: "Stupid Spotify", prize: "Worst UX", role: "Team project" },
  ],
  skills: [
    { group: "AI and ML", items: ["LLM agents", "Tool calling", "RAG", "Embeddings and reranking", "MCP", "VLMs", "Model evaluation", "Ollama", "llama.cpp", "GGUF on-device LLMs", "YOLOv8", "ONNX", "MediaPipe", "face-api.js", "PyTorch", "Reinforcement learning (PPO)", "TensorFlow", "scikit-learn", "pandas", "OpenCV"] },
    { group: "Languages", items: ["Python", "TypeScript and JavaScript", "Rust", "C#/.NET", "C++", "Kotlin (Android)", "SQL"] },
    { group: "Web and backend", items: ["React", "Next.js", "Tailwind CSS", "Three.js", "FastAPI", "Node.js", "REST APIs", "WebSockets", "SQLite", "MongoDB", "PostgreSQL (Supabase)", "MySQL"] },
    { group: "Infrastructure", items: ["Linux", "Nix/NixOS (flakes)", "Docker", "AWS (EC2, S3)", "Tailscale", "Caddy", "sops-nix", "GitHub Actions", "pytest", "xUnit", "Playwright", "Jira and Confluence"] },
    { group: "Hardware and embedded", items: ["Arduino", "ESP32", "Raspberry Pi", "BLE", "UART serial", "EMG sensors", "CAN bus and closed-loop control"] },
    { group: "Games and AR/VR", items: ["Unity", "Meta Quest (Meta XR SDK, XR Interaction Toolkit, OpenXR)", "Snap Spectacles", "Google Cardboard"] },
    { group: "3D and CAD", items: ["Blender", "3D printing"] },
  ],
  alsoUsed: ["Cursor", "Claude Code", "Bash", "Java", "Onshape"],
};

/** Case studies, in display order. /llms.txt uses this so the bot surface matches the projects page. */
export function highlightProjects(): Project[] {
  return site.projects
    .filter((p) => p.group === "featured")
    .slice()
    .sort((a, b) => a.order - b.order);
}

/** The one project the home page leads with. */
export function leadProject(): Project | undefined {
  return site.projects.find((p) => p.rank === "lead");
}

/** The home page's featured cards, in display order. */
export function featuredProjects(): Project[] {
  return site.projects
    .filter((p) => p.rank === "featured")
    .sort((a, b) => a.order - b.order);
}

/**
 * The award a project won, if any. Derived from `site.awards` rather than stored
 * on the project, so a badge and the awards table can never disagree.
 */
export function awardFor(projectName: string): SiteAward | undefined {
  const target = projectName.toLowerCase();
  return site.awards.find((award) => award.project.toLowerCase() === target);
}

export function getProject(id: string): Project | undefined {
  return site.projects.find((p) => p.id === id);
}

export function getExperience(org: string): Experience | undefined {
  return site.experience.find((e) => e.org === org);
}

export function getExperienceById(id: string): Experience | undefined {
  return site.experience.find((e) => e.id === id);
}

export default site;
