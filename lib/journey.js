// The career story in one place. The home page chapter bar, the résumé timeline
// and the project carousel all read from this file, so a new role or project is
// added here once.

// Five chapters, oldest first. `why` is one sentence in your own words on why you
// took this step; an empty string keeps it hidden.
export const chapters = [
  {
    id: "foundations",
    number: "01",
    years: "2016–2019",
    title: "Foundations",
    summary: "Computer science with math and statistics at the University of Toronto, and my first data-mining and NLP work at a Tsinghua University institute in 2018.",
    why: ""
  },
  {
    id: "perception",
    number: "02",
    years: "2020–2023",
    title: "Perception & language",
    summary: "Computer vision on satellite data at Em-data, NLP for policy forecasting at Ping An, then an M.S. in Computer Engineering at USC, where I hand-wrote CUDA kernels.",
    why: ""
  },
  {
    id: "agents",
    number: "03",
    years: "2024–2025",
    title: "Agents that talk with people",
    summary: "Multi-agent companions at AffectusAI, multimodal RAG and voice agents in production at All Abilities and Across America, and hackathon wins with Llama Stack and CUDA code generation.",
    why: ""
  },
  {
    id: "robots",
    number: "04",
    years: "2025–2026",
    title: "Robots that interact with people",
    summary: "Real-time voice and vision for IntBot's humanoid robots, and first author of an NVIDIA Cosmos Cookbook recipe on egocentric social reasoning.",
    why: ""
  },
  {
    id: "infrastructure",
    number: "05",
    years: "2026–now",
    title: "Infrastructure for robot learning",
    summary: "Founding Cloud Architect at Neural Motion, building the data platform and GPU clusters that turn one robot's data into training data for robots with different bodies (cross-embodiment), and a core author of a survey on closed-loop world models for robot learning.",
    why: ""
  }
];

// Jobs, newest first. `start` (YYYY-MM) orders entries inside a chapter.
export const experience = [
  {
    id: "neural-motion",
    chapter: "infrastructure",
    start: "2026-08",
    company: "Neural Motion",
    position: "Founding Cloud Architect",
    duration: "August 2026 - Present",
    location: "Ontario, CA (Remote)",
    country: "United States",
    highlight: "Building GPU training clusters on GCP for cross-embodiment robot learning",
    details: [
      "Lead cloud and ML infrastructure for Neural Motion's cross-embodiment data platform, covering distributed training, inference, and production AI services.",
      "Design and operate GPU training clusters on GCP, including checkpointing, spot recovery, and high-speed interconnect validation for large-scale robot-policy training.",
      "Build data-platform infrastructure that turns source-embodiment robot data into target-aligned training data across heterogeneous robot bodies."
    ]
  },
  {
    id: "intbot",
    chapter: "robots",
    start: "2025-10",
    company: "IntBot",
    position: "Robotics Engineer",
    duration: "October 2025 - July 2026",
    location: "Ontario, CA (Remote)",
    country: "United States",
    highlight: "Post-trained VLMs for edge robot perception, published as NVIDIA Cosmos Cookbook recipes",
    details: [
      "Improved LiveKit latency for humanoid robots, enhancing real-time communication.",
      "Synchronized action agent signals with voice agents on the WebRTC layer for seamless interactions.",
      "Designed and trained a Vision Language Model-based VAD to improve person localization in multi-person conversations.",
      "Assisted in training and evaluating an Omni multimodal model integrating vision, audio, text, and action inputs.",
      "Post-trained Vision Language Models and deployed them on edge hardware for robot perception, published as NVIDIA Cosmos Cookbook recipes (Cosmos-Reason2 on Jetson AGX Thor)."
    ]
  },
  {
    id: "across-america",
    chapter: "agents",
    start: "2025-07",
    company: "Across America Insurance Services",
    position: "Forward Deployed Engineer",
    duration: "July 2025 - October 2025",
    location: "Riverside, CA",
    country: "United States",
    highlight: "AI voice agent that saves 2 hours of human calling time daily",
    details: [
      "Designed and developed an AI Voice Agent outbound calling system to streamline cancellation and renewal workflows, saving 2 hours of human calling time daily.",
      "Developed a generalized MCP server that integrates seamlessly with ChatGPT and Claude connectors for enhanced API documentation.",
      "Implemented a batch transcription pipeline for 3CX recordings, ensuring efficient updates to the ConceptOne System."
    ]
  },
  {
    id: "all-abilities",
    chapter: "agents",
    start: "2024-12",
    company: "All Abilities Solutions",
    position: "Applied AI Engineer",
    duration: "December 2024 - July 2025",
    location: "Seattle, WA",
    country: "United States",
    highlight: "+40% accuracy fine-tuning Qwen2.5-VL with SFT + GRPO",
    details: [
      "AI SaaS Platform Development: Developed unified AI SaaS platform with multimodal RAG and long-term memory for Northwest Center and Marriott Bonvoy, featuring real-world automation and customer service workflows.",
      "Model Optimization on Verticals: Fine-tuned Qwen2.5-VL (3B parameters) using SFT + GRPO, achieving 40% accuracy improvement in domain-specific visual recognition tasks for janitorial automation workflows.",
      "Edge Deployment: Deployed lightweight models (DeepSeek R1, Gemma 3B) on mobile with MLX, MLC Chat and Google AI Edge Gallery, maintaining offline capabilities on mobile devices.",
      "On-device OCR & Text Extraction: Deployed lightweight OCR models for real-time document processing, reducing text extraction latency from minutes to seconds on mobile devices.",
      "Multimodal Agent Architecture: Architected a real-time, Manus-inspired agent system for browser automation by implementing its core agentic loop with LangManus, leveraging the underlying LangGraph foundation to manage complex state and cyclical workflows while integrating with Vapi for voice I/O.",
      "Cross-platform Migration: Migrated from Next.js PWA to React Native (Expo + Solito) ensuring consistent web/mobile experience; connected external systems via Model Context Protocols with Firebase and Vercel analytics dashboards.",
      "AI Safety & Monitoring: Implemented comprehensive observability using Arize for voice pipeline tracing and Hume AI for real-time sentiment analysis, ensuring enterprise-grade reliability and user safety."
    ]
  },
  {
    id: "affectusai",
    chapter: "agents",
    start: "2024-06",
    company: "AffectusAI",
    position: "AI Full Stack Engineer",
    duration: "June 2024 - December 2024",
    location: "New York, NY",
    country: "United States",
    highlight: "+40% user engagement with a LangGraph multi-agent companion",
    details: [
      "Personalized Growth Companion AI: Led end-to-end design and development of Personalized Growth Companion AI, a multi-agent system architected with LangGraph delivering proactive personalized experiences focused on personal growth, resulting in 40% boost in user engagement for self-reflection features.",
      "Digital Self Module: Engineered a deep personalization engine (the \"Digital Self\" module) by fine-tuning foundation models (Llama series) on user-specific corpora, creating a high-fidelity simulation of the user's internal thought processes and vectorized long-term memory.",
      "RLHF Pipeline Implementation: Implemented an advanced RLHF pipeline (Growth-Oriented Principled Adversarial Training) to train a professional \"Coach\" agent (the reasoning core), whose constructive and contrastive feedback are dynamically tailored to the user's emotional state as determined by a real-time Perception & Analysis module.",
      "AI Safety Gateway: Built and deployed a robust, low-latency AI Safety Gateway (the final output filter) that processes all model outputs through a series of checks (keywords, classifiers, LLM-judge), ensuring responsible user interaction while maintaining high throughput.",
      "System Integration & Optimization: Integrated and optimized the end-to-end system, engineering a predictive context pipeline with GraphRAG to pre-load relevant user memories, significantly reducing inference latency via optimized KV cache management, and incorporating a lightweight \"synthesis model\" (Weave Layer) that crafts a seamless internal dialogue."
    ]
  },
  {
    id: "ping-an",
    chapter: "perception",
    start: "2021-05",
    company: "Ping An Technology",
    position: "Machine Learning Engineer Intern (NLP)",
    duration: "May 2021 - August 2021",
    location: "Shanghai",
    country: "China",
    highlight: "78% accuracy forecasting policy releases with temporal GNNs",
    details: [
      "Temporal Graph Neural Networks: Developed temporal graph neural networks for policy release prediction, analyzing historical policy documents, public opinions, and research reports to forecast timing and content of regulatory announcements with 78% accuracy.",
      "Event Extraction Pipeline: Built an event extraction pipeline using ElasticSearch, regex, and StanfordCoreNLP to extract government and industry elite opinions on policy impacts across sectors, processing 10,000+ documents daily.",
      "Policy Linkage Models: Engineered policy linkage models on computational flow platform, enabling real-time monitoring of policy-market dynamics for investment decision support and regulatory compliance analysis."
    ]
  },
  {
    id: "em-data",
    chapter: "perception",
    start: "2020-09",
    company: "Shanghai Em-data Technology Co., Ltd.",
    position: "Machine Learning Engineer Intern (CV)",
    duration: "September 2020 - November 2020",
    location: "Shanghai",
    country: "China",
    highlight: "+15% precipitation detection accuracy from satellite data",
    details: [
      "Precipitation Detection Research: Conducted research on precipitation detection using satellite data based on modified Deeplab V3+, achieving 15% improvement in detection accuracy through custom neural architectures and loss functions.",
      "Data Synthesis: Synthesized satellite data with numerical weather prediction models from National Meteorological Center, optimizing Vision Transformer model features modality for enhanced precipitation detection accuracy.",
      "Data Preprocessing Pipeline: Designed comprehensive data preprocessing pipeline for large-scale weather data, implementing image cropping, stitching, and geographic coordinate system alignment."
    ]
  },
  {
    id: "tsinghua",
    chapter: "foundations",
    start: "2018-07",
    company: "Institute for China Sustainable Urbanization, Tsinghua University",
    position: "Big Data Engineer Intern",
    duration: "July 2018 - August 2018",
    location: "Beijing",
    country: "China",
    highlight: "NLP on city-office data and a CNN that detects website bots",
    details: [
      "Built database of biochemical corporations using data mining techniques.",
      "Analyzed raw data from city offices using NLP and deep learning for research publications.",
      "Developed image recognition model with Convolutional Neural Net to detect website bots."
    ]
  }
];

export const education = [
  {
    id: "usc",
    chapter: "perception",
    start: "2021-07",
    institution: "University of Southern California",
    degree: "Master in Computer Engineering",
    duration: "July 2021 - December 2023",
    city: "Los Angeles",
    country: "United States"
  },
  {
    id: "uoft",
    chapter: "foundations",
    start: "2016-08",
    institution: "University of Toronto",
    degree: "B.Sc. Specialist in Computer Science, Minor in Mathematics & Statistics",
    duration: "August 2016 - June 2021",
    city: "Toronto",
    country: "Canada"
  }
];

// Projects, newest first (the carousel order). `start` is an approximate month
// for ordering on the timeline; `date` is what the site shows. Each project's line
// figure on the project page is drawn in components/project-figure/figures.js.
export const projects = [
  {
    id: "v2d-challenge",
    chapter: "infrastructure",
    start: "2026-09",
    category: "NVIDIA V2D Challenge",
    title: "Video-to-Data Challenge 2026",
    date: "Fall 2026",
    description: "Competed as team Neural Motion in three tracks of NVIDIA's Video-to-Data Challenge: reconstructing humans, objects and object poses from third-person video, training physics-based motion policies on 8×H100 GCP Spot VMs, and reconstructing egocentric hand–object interaction.",
    stack: [
      { name: "SAM 3D Body" },
      { name: "PyTorch" },
      { name: "GCP" },
      { name: "Docker" }
    ],
    live: "https://huggingface.co/datasets/robertzty/v2d-2026-neural-motion-track1-container",
    liveLabel: "Hugging Face"
  },
  {
    id: "cosmos-edge-vlm",
    chapter: "robots",
    start: "2026-04",
    category: "NVIDIA Cosmos Cookbook",
    title: "Edge VLM Perception on Jetson Thor",
    date: "Spring 2026",
    description: "IntBot recipe in the NVIDIA Cosmos Cookbook: Cosmos-Reason2-2B quantized to FP8 and built into TensorRT engines on Jetson AGX Thor, giving social robots real-time scene understanding without cloud inference.",
    stack: [
      { name: "Cosmos-Reason2-2B" },
      { name: "TensorRT" },
      { name: "Jetson Thor" },
      { name: "FP8" }
    ],
    live: "https://nvidia-cosmos.github.io/cosmos-cookbook/recipes/inference/reason2/intbot_edge_vlm/inference.html",
    liveLabel: "Recipe",
    github: "https://github.com/nvidia-cosmos/cosmos-cookbook"
  },
  {
    id: "reading-club",
    chapter: "robots",
    start: "2026-04",
    category: "community",
    title: "Robotics & World Models Reading Club",
    date: "Spring 2026",
    description: "Co-organize, with Neural Motion as sponsor, a weekly San Francisco reading club on world models and robot learning (V-JEPA 2, policy adaptation, video world models) that brings together researchers from UC Berkeley, Stanford, NVIDIA and Bay Area robotics startups.",
    stack: [
      { name: "World Models" },
      { name: "V-JEPA 2" },
      { name: "Robot Learning" }
    ],
    live: "https://luma.com/561xgirg",
    liveLabel: "Luma"
  },
  {
    id: "cosmos-egocentric",
    chapter: "robots",
    start: "2026-01",
    badge: "First author",
    category: "NVIDIA Cosmos Cookbook",
    title: "Egocentric Social Reasoning with Cosmos-Reason2",
    date: "Winter 2026",
    description: "First author of an NVIDIA Cosmos Cookbook recipe that evaluates Cosmos-Reason2-8B on IntBot humanoid robots: reading greetings and gestures, tracking object motion, managing attention across several people and respecting social boundaries in live service settings.",
    stack: [
      { name: "Cosmos-Reason2-8B" },
      { name: "VLM" },
      { name: "Humanoid Robots" }
    ],
    live: "https://nvidia-cosmos.github.io/cosmos-cookbook/recipes/inference/reason2/intbot_showcase/inference.html",
    liveLabel: "Recipe",
    github: "https://github.com/nvidia-cosmos/cosmos-cookbook"
  },
  {
    id: "inflection-livekit",
    chapter: "agents",
    start: "2025-06",
    category: "AGI House hackathon",
    title: "Inflection AI + LiveKit Integration",
    date: "Summer 2025",
    description: "Built real-time emotional AI system using Pi 3.1's emotion attribute labeling with LiveKit WebRTC integration and Tavus for digital human coaching.",
    stack: [
      { name: "Pi 3.1" },
      { name: "LiveKit" },
      { name: "Tavus" }
    ],
    bullets: [
      "Built real-time emotional AI system using Pi 3.1's emotion attribute labeling with LiveKit WebRTC integration.",
      "Integrated Tavus for digital human coaching with dynamic emotional state detection during live sessions."
    ]
  },
  {
    id: "accessible-codegen",
    chapter: "agents",
    start: "2025-06",
    category: "AI Engineering hackathon",
    title: "Accessible Front-End Codegen",
    date: "Summer 2025",
    description: "Co-developed WCAG-compliant UI generator outperforming frontier LLMs by 32% using Reasoning Reward Model (RRM).",
    stack: [
      { name: "Qwen 4B" },
      { name: "Unsloth" },
      { name: "Claude 4" },
      { name: "Gemini 2.5" }
    ],
    bullets: [
      "Fine-tuned Qwen 4B with custom Unsloth strategy achieving 91% compliance score with axe-core and WAVE evaluation.",
      "Created 18M token accessibility dataset using Claude 4 and Gemini 2.5 Flash for specialized training."
    ]
  },
  {
    id: "cuda-codegen",
    chapter: "agents",
    start: "2025-04",
    badge: "1st place",
    category: "GPU hackathon",
    title: "CUDA Codegen System",
    date: "Spring 2025",
    description: "1st Place: Built PyTorch-to-CUDA transpiler achieving 40% average speedup using fine-tuned Llama DeepSeek7B.",
    stack: [
      { name: "PyTorch" },
      { name: "CUDA" },
      { name: "Llama" },
      { name: "GRPO" }
    ],
    bullets: [
      "Built PyTorch-to-CUDA transpiler achieving 40% average speedup using fine-tuned Llama DeepSeek7B.",
      "Applied GRPO optimization with compile success, correctness, and performance reward signals."
    ],
    live: "https://words.strongcompute.com/p/strong-compute-gpu-hackathon-recap",
    liveLabel: "Hackathon recap"
  },
  {
    id: "compllama",
    chapter: "agents",
    start: "2024-10",
    badge: "2nd place",
    category: "Llama Impact hackathon",
    title: "Compllama",
    date: "Fall 2024",
    description: "2nd Place: Developed AI compliance automation processing 500+ municipalities using Llama Stack Framework with Together AI.",
    stack: [
      { name: "Llama" },
      { name: "ChromaDB" },
      { name: "LlamaIndex" },
      { name: "Together AI" }
    ],
    bullets: [
      "Developed AI compliance automation processing 500+ municipalities using Llama Stack Framework with Together AI.",
      "Won Best Usage of Llama Stack award for innovative ChromaDB + LlamaIndex orchestration."
    ],
    live: "https://lablab.ai/event/llama-impact-hackathon/compllama/compllama",
    liveLabel: "lablab.ai"
  },
  {
    id: "lane-simulation",
    chapter: "perception",
    start: "2023-09",
    category: "autonomous driving",
    title: "Lane Simulation in Autonomous Driving Training",
    date: "Fall 2023",
    description: "Developed a Generative Adversarial Network (GAN) to transform abstract lane depictions into realistic road conditions, integrating Meta's Segment Anything Model (SAM) to improve ground truth masks for autonomous driving training.",
    stack: [
      { name: "GANs" },
      { name: "Python" },
      { name: "Pytorch" }
    ]
  },
  {
    id: "depthwise-conv",
    chapter: "perception",
    start: "2022-01",
    category: "parallel computing",
    title: "Depthwise Separable Convolution Acceleration on GPU",
    date: "Winter 2022",
    description: "Accelerated Depthwise Separable Convolution on GPU by implementing a parallelized GEMM approach and optimizing memory access patterns through data re-usage in shared memory and register-level shuffling.",
    stack: [
      { name: "CUDA" },
      { name: "GEMM" },
      { name: "C++" }
    ]
  }
];

// Papers, newest first, listed under Publications on the résumé page. `authors` is the author
// line in order: the names shown, and a number for each run of authors left out (shown as "…").
export const publications = [
  {
    id: "closed-loop-world-models",
    title: "From Prediction to Control: A Survey of Closed-Loop World Models for Robot Learning",
    // 75 authors: the first three, 9 more, Tingyu Zhang (13th), 62 more
    authors: ["Hejia Geng", "Junzhe Wang", "Lingjun Cheng", 9, "Tingyu Zhang", 62],
    role: "Core author",
    venue: "Preprints.org",
    date: "November 2026",
    summary: "Organizes the literature on world models for robot learning along the path from prediction to control: four design dials that describe a model, and five pathways through which its predictions change what a robot does.",
    links: [
      // the page without a version number always shows the latest version
      { label: "Preprint", href: "https://www.preprints.org/manuscript/202611.0078" },
      { label: "Paper list", where: "on GitHub", href: "https://github.com/aitofound/awesome-robot-world-model" }
    ]
  }
];

export const scholarProfile = "https://scholar.google.com/citations?user=2OYM-BEAAAAJ";

const kindOrder = { education: 0, work: 1, project: 2 };

// Chapters with their education, work and project entries, oldest first.
export function timelineByChapter() {
  const entries = [
    ...education.map((item) => ({ ...item, kind: "education" })),
    ...experience.map((item) => ({ ...item, kind: "work" })),
    ...projects.map((item) => ({ ...item, kind: "project" })),
  ];
  return chapters.map((chapter) => ({
    ...chapter,
    entries: entries
      .filter((item) => item.chapter === chapter.id)
      .sort((a, b) => a.start.localeCompare(b.start) || kindOrder[a.kind] - kindOrder[b.kind]),
  }));
}

export const chapterById = (id) => chapters.find((chapter) => chapter.id === id);
