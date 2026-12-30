/*
  ============================================================
  SINGLE SOURCE OF TRUTH
  Edit this file to update the entire portfolio.
  No content changes are required in index.html or app.js.
  ============================================================
*/

window.PORTFOLIO_DATA = {
  seo: {
    title: "Yashwant Singh Thakur | Data Science, ML & AI Portfolio",
    description:
      "Portfolio of Yashwant Singh Thakur — Computer Science undergraduate building data analytics, machine learning, RAG and AI-powered applications.",
    keywords: "Yashwant Singh Thakur, Data Science, Machine Learning, AI, Python, FastAPI, RAG, Portfolio"
  },

  person: {
    name: "Yashwant Singh Thakur",
    shortName: "Yashwant",
    role: "Data Science • Machine Learning • AI",
    availability: "Open to internships, full-time and remote opportunities",
    email: "yashhwantsinghthakur@gmail.com",
    phone: "+91-7067969229",
    location: "Chhattisgarh, India",
    linkedin: "https://www.linkedin.com/in/YashwantSinghThakur",
    github: "https://github.com/YashhwantSinghTHakur",
    resumeFile: "Resume YST.pdf",
    initials: "YST"
  },

  hero: {
    eyebrow: "Computer Science Undergraduate • 2027",
    titlePrefix: "I build",
    rotatingWords: ["data products", "ML systems", "AI experiences", "creator tools"],
    description:
      "Computer Science & Engineering undergraduate specializing in Data Science, Machine Learning and AI. I build end-to-end analytics, predictive models and AI systems that turn raw information into useful decisions and experiences.",
    primaryCta: { label: "Explore my work", target: "#projects" },
    secondaryCta: { label: "Let's connect", target: "#contact" }
  },

  quickFacts: [
    { value: "5", label: "Featured projects" },
    { value: "2", label: "Industry trainings" },
    { value: "5", label: "Certifications" },
    { value: "2027", label: "B.Tech graduation" }
  ],

  about: {
    heading: "Building practical AI with a data-first mindset.",
    paragraphs: [
      "My work spans data cleaning, exploratory analysis, feature engineering, statistical analysis, classification and regression modeling, API development, and Retrieval-Augmented Generation.",
      "I enjoy projects where software, data and AI come together—from understanding player behavior and churn to transforming long-form educational video into searchable knowledge."
    ],
    interests: ["Generative AI", "Machine Learning", "Data Analytics", "Applied AI Systems"]
  },

  audiences: [
    {
      icon: "briefcase",
      label: "For recruiters & teams",
      title: "Evidence over buzzwords",
      text: "Explore projects with clear problem framing, technical stacks, engineering choices and measurable model-evaluation workflows.",
      chips: ["End-to-end projects", "APIs", "ML pipelines", "Testing"]
    },
    {
      icon: "sparkles",
      label: "For creators & collaborators",
      title: "AI that makes content easier to work with",
      text: "I am interested in creator-facing systems such as semantic search, summarization, knowledge extraction, content intelligence and AI-assisted workflows.",
      chips: ["RAG", "Video → knowledge", "Search", "Automation"]
    }
  ],

  skills: [
    {
      category: "Data & Machine Learning",
      items: ["Python", "Pandas", "NumPy", "Scikit-Learn", "Feature Engineering", "EDA", "Statistical Analysis", "Model Evaluation"]
    },
    {
      category: "AI & Retrieval",
      items: ["RAG", "Ollama", "Llama 3.2", "Whisper", "BGE-M3", "Semantic Retrieval", "Prompt Workflows"]
    },
    {
      category: "Backend & Web",
      items: ["FastAPI", "Flask", "Django", "REST APIs", "RBAC", "HTML", "CSS"]
    },
    {
      category: "Data Tools & Platforms",
      items: ["SQL", "Advanced Excel", "Power Query", "Power Pivot", "Jupyter Notebook", "Google Colab", "FFmpeg", "VS Code"]
    },
    {
      category: "Engineering Foundations",
      items: ["OOP", "DBMS", "Operating Systems", "Computer Networks", "Git", "GitHub", "API Testing", "Pytest"]
    }
  ],

  projects: [
    {
      slug: "careerlens",
      title: "CareerLens AI",
      period: "Dec 2026",
      type: "Agentic AI / NLP",
      featured: true,
      summary: "CareerLens compares a résumé with a job description, highlights skills the résumé doesn’t mention, and turns those gaps into a learning plan and mock interview questions.",
      problem: "Which requirements can I already show evidence for, and what should I practice before the interview?",
      contributions: [
        "I combined keyword matching with MiniLM embeddings so applicants can compare exact terms with similarities in meaning.",
        "I used LangGraph to coordinate résumé analysis, study planning and interview practice. A document chat lets users check answers against cited passages from their own files."
      ],
      stack: ["React", "FastAPI", "LangGraph", "Ollama", "ChromaDB", "scikit-learn"]
    },
    {
      slug: "safesignal",
      title: "SafeSignal AI",
      period: "Dec 2026",
      status: "Research prototype",
      type: "Machine learning / NLP",
      featured: true,
      summary: "A traffic incident review tool that classifies reports and estimates disruption. Operators can edit the prediction and checklist before approving or rejecting a record.",
      problem: "The same description can carry different traffic impact labels. How can a model flag serious disruptions without raising too many false alarms?",
      contributions: [
        "I trained text classifiers on public traffic reports and compared missed critical incidents with false alerts.",
        "I built a Streamlit review screen and a FastAPI service that saves the original prediction and the operator’s decision in SQLite."
      ],
      stack: ["Python", "scikit-learn", "FastAPI", "Streamlit", "SQLite"],
      github: "https://github.com/YashhwantSinghTHakur/SafeSignalAI",
      evaluation: "https://github.com/YashhwantSinghTHakur/SafeSignalAI/blob/main/EVALUATION.md"
    },
    {
      slug: "deepfake-interception",
      title: "AI-Based Real-Time Deepfake & Voice Interception System",
      period: "Aug 2026 — Present",
      status: "Ongoing • Team Project",
      type: "AI / Deep Learning",
      featured: true,
      summary:
        "A real-time AI system for detecting deepfake video and AI-generated or manipulated voice content.",
      problem:
        "Synthetic media is becoming increasingly difficult to distinguish from authentic video and audio, creating a need for fast multimodal detection systems.",
      contributions: [
        "Developing computer-vision and deep-learning approaches for facial and video-frame manipulation analysis.",
        "Working on audio and voice analysis to distinguish authentic human speech from synthetic or manipulated audio.",
        "Contributing to preprocessing, model development, testing, evaluation and system integration."
      ],
      stack: ["Python", "Deep Learning", "Computer Vision", "Audio Processing"],
      github: ""
    },
    {
      slug: "freemium-gaming",
      title: "Freemium Gaming Monetization & Player Retention",
      period: "Jun 2026 — Jul 2026",
      status: "Data Analytics Project",
      type: "Data / ML",
      featured: true,
      summary:
        "An end-to-end analytics and machine-learning pipeline for player engagement, retention, monetization and churn analysis.",
      problem:
        "Freemium games need to understand who stays, who spends and which players are likely to churn so teams can make better retention decisions.",
      contributions: [
        "Built behavioral player segments from engagement and spending patterns.",
        "Trained and evaluated Logistic Regression and Random Forest churn models to generate churn-risk signals.",
        "Designed a modular Python codebase with data-loading, retention, monetization, player-analysis and utility modules.",
        "Added automated testing with Pytest."
      ],
      stack: ["Python", "Pandas", "NumPy", "Advanced Excel", "Power Query", "Random Forest", "Logistic Regression", "Pytest"],
      github: ""
    },
    {
      slug: "house-price",
      title: "House Price Prediction",
      period: "Feb 2026 — Mar 2026",
      status: "Machine Learning Project",
      type: "Data / ML",
      featured: true,
      summary:
        "A reproducible regression pipeline for predicting median house values from demographic, housing and geographic features.",
      problem:
        "Estimate house values while preventing leakage and keeping preprocessing consistent across training and inference.",
      contributions: [
        "Implemented preprocessing, EDA, feature engineering, model training and evaluation.",
        "Used Scikit-Learn Pipeline and ColumnTransformer for reproducible preprocessing and leakage prevention.",
        "Benchmarked Linear Regression, Random Forest and Gradient Boosting using MAE, MSE, RMSE and R²."
      ],
      stack: ["Python", "Pandas", "NumPy", "Scikit-Learn", "Matplotlib", "Seaborn", "Jupyter"],
      github: ""
    },
    {
      slug: "ragenius",
      title: "RAGenius — Generative AI Context Engine",
      period: "Aug 2025 — Oct 2025",
      status: "Academic / Personal Project",
      type: "GenAI / RAG",
      featured: true,
      summary:
        "A local Retrieval-Augmented Generation pipeline that turns educational course videos into searchable knowledge for context-aware learning interactions.",
      problem:
        "Long educational videos are difficult to search and revisit. The project converts video content into structured, semantically retrievable knowledge.",
      contributions: [
        "Built an automated video-to-knowledge flow with FFmpeg audio extraction and Whisper Hindi-to-English transcription.",
        "Chunked content into JSON and used BGE-M3 embeddings for semantic representation.",
        "Implemented local semantic retrieval with cosine similarity and Joblib-based vector storage.",
        "Developed FastAPI endpoints with Llama 3.2 for context-aware Q&A, summarization and MCQ generation in Hinglish."
      ],
      stack: ["Python", "FastAPI", "Ollama", "Llama 3.2", "FFmpeg", "Whisper", "BGE-M3", "Scikit-Learn"],
      github: ""
    }
  ],

  experience: [
    {
      company: "KodeZen Technologies Pvt. Ltd.",
      location: "Bhilai, Chhattisgarh",
      role: "Vocational Trainee — AI Powered Data Analytics with Python & Advanced Excel",
      period: "Jun 2026 — Jul 2026",
      bullets: [
        "Completed vocational training focused on data cleaning, preprocessing, exploratory analysis and insight generation.",
        "Applied Python, Pandas, NumPy and Advanced Excel to analyze datasets and identify meaningful patterns.",
        "Developed practical understanding of data visualization, statistical analysis and data-driven decision-making."
      ]
    },
    {
      company: "RAYS IT & Design World Pvt. Ltd.",
      location: "Raipur, Chhattisgarh",
      role: "Vocational Trainee — Web Development with Python & Django",
      period: "Jun 2025 — Jul 2025",
      bullets: [
        "Built practical experience in full-stack application development using Python, Django and relational databases.",
        "Implemented ORM and RESTful API patterns for database operations and secure data routing.",
        "Worked with scalable backend models, views and template structures following standard SDLC practices."
      ]
    }
  ],

  education: [
    {
      institution: "Bhilai Institute of Technology",
      location: "Raipur, Chhattisgarh",
      degree: "B.Tech in Computer Science and Engineering",
      period: "2023 — 2027 (Expected)",
      detail: "CGPA: 6.7"
    },
    {
      institution: "Saraswati Shishu Mandir School",
      location: "Kanker, Chhattisgarh",
      degree: "Senior Secondary Examination (Class XII)",
      period: "2023",
      detail: "59%"
    },
    {
      institution: "Saraswati Shishu Mandir School",
      location: "Kanker, Chhattisgarh",
      degree: "Secondary School Examination (Class X)",
      period: "2021",
      detail: "96.5%"
    }
  ],

  certifications: [
    "CodeWithHarry — The Ultimate Job Ready Data Science Course",
    "CodeWithHarry — Complete 2025 Python Bootcamp",
    "CS50 — Introduction to Programming with Python",
    "Deloitte — Data Analytics Job Simulation",
    "Forage AWS — Solutions Architecture Job Simulation"
  ],

  collaboration: {
    heading: "Have data, content or an AI idea? Let's make it useful.",
    text:
      "I’m open to early-career roles and thoughtful collaborations involving data analytics, machine learning, GenAI, creator tooling, semantic search, content intelligence or backend APIs.",
    prompts: [
      "Turn long-form content into searchable knowledge",
      "Build a data dashboard or analytics workflow",
      "Prototype an ML-powered product feature",
      "Create a lightweight AI or API backend"
    ]
  },

  footer: {
    note: "Designed as a single-source portfolio: edit data.js to update all portfolio content.",
    copyright: "© 2026 Yashwant Singh Thakur"
  }
};
