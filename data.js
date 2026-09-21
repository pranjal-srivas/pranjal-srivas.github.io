/* ============================================================
   Pranjal Srivastava — site data (single source of truth)
   ------------------------------------------------------------
   Everything on the site is rendered from this file: the
   research map graph, the project cards, the publication list,
   the conference record, the live citation metrics, and every
   cross-link between them.

   Node types:
     area          research theme (graph hub)
     project       a body of work
     paper         a publication
     presentation  a conference talk or poster (archive)

   Cross-links are declared once, here. A project lists the
   areas it belongs to and the papers it produced; the renderers
   + graph build the reverse links automatically, so "papers
   point to actual projects" stays true without ever maintaining
   a link in two places.

   UNPUBLISHED WORK: projects carrying a `stage` are in progress
   or under review. Their summaries are deliberately written at
   the level of the question and the approach — no results, no
   venues, no numbers — until the work is public.

   Citations: `metrics` below is an OFFLINE FALLBACK mirrored
   from citations.json. The live numbers are loaded at runtime
   from citations.json (refreshed automatically from Google
   Scholar by .github/workflows/update-citations.yml). If that
   fetch fails, the page falls back to these values, so the site
   never shows a blank citation count.
   ============================================================ */

window.SITE = {

  /* ---- research areas (the graph's hubs) ----------------
     `icon` selects an inline SVG glyph drawn in app.js. */
  areas: [
    {
      id: "info-theory", short: "Information Theory", icon: "entropy",
      label: "Information Theory",
      blurb: "Entropy, locality of information, and what a signal can actually tell you.",
    },
    {
      id: "ont", short: "Long-Read Seq", icon: "squiggle",
      label: "Long-Read Sequencing",
      blurb: "Oxford Nanopore squiggles — the raw current trace before it becomes a base.",
    },
    {
      id: "privacy", short: "Differential Privacy", icon: "shield",
      label: "Differential Privacy",
      blurb: "Releasing biomedical signal without releasing the person inside it.",
    },
    {
      id: "linguistics", short: "Linguistics", icon: "glyph",
      label: "Linguistics",
      blurb: "Historical Germanic morphology and the information structure of language.",
    },
    {
      id: "morphogenesis", short: "Morphogenesis", icon: "cells",
      label: "Morphogenesis & Bioelectricity",
      blurb: "How cells decide what to build — bioelectric pattern and synthetic biobots.",
    },
    {
      id: "genomics", short: "Genomics & Biostat", icon: "helix",
      label: "Genomics & Biostatistics",
      blurb: "Statistical modeling of cohorts, phenotypes, and molecular data.",
    },
  ],

  /* ---- projects -----------------------------------------
     status:   "active" | "past"
     stage:    optional — shown as a badge on in-progress work
     featured: surfaces the project on the home page          */
  projects: [
    {
      id: "channel", status: "active", years: "2026 – present", featured: true,
      stage: "In development",
      title: "Joint basecalling & modification calling",
      summary: "Most nanopore pipelines decode the sequence first and ask about base modifications afterwards, as a second pass over an already-lossy result. I am building a single model that reads sequence and modification state out of the raw current together, so the evidence for a methylated base is never discarded before it is used.",
      areas: ["ont", "info-theory"],
      papers: [], presentations: [],
      tags: ["ONT", "basecalling", "methylation", "deep learning"],
    },
    {
      id: "ont-info", status: "active", years: "2024 – present", featured: true,
      title: "Information-theoretic validation of long-read data",
      summary: "Quantifying how much usable information a raw nanopore squiggle actually carries, and using that signal to flag low-quality reads before they propagate downstream — a principled QC step grounded in information theory rather than heuristic thresholds.",
      areas: ["info-theory", "ont"],
      papers: [], presentations: ["biomath"],
      tags: ["ONT", "info theory", "QC"],
    },
    {
      id: "collision", status: "active", years: "2025 – present", featured: true,
      stage: "Manuscript in preparation",
      title: "Collision entropy as a model-collapse diagnostic",
      summary: "Generative language models trained on their own output drift toward a narrower distribution. I am testing whether collision entropy — and its century-old lexical cousin, Yule's K — can detect that narrowing early, from text alone, without access to the model that produced it.",
      areas: ["info-theory", "linguistics"],
      papers: [], presentations: ["focm"],
      tags: ["info theory", "model collapse", "NLP"],
    },
    {
      id: "dp", status: "active", years: "2024 – present", featured: true,
      stage: "Manuscript in review",
      title: "Differential privacy for longitudinal biomedical signals",
      summary: "Standard privacy mechanisms treat a time series as a bag of numbers and destroy exactly the structure that makes it clinically useful. This work designs noise shaped to the geometry of the signal itself, so that mood trajectories and physiological recordings can be released with a formal guarantee and still say something true.",
      areas: ["privacy", "genomics"],
      papers: [], presentations: [],
      tags: ["privacy", "longitudinal", "K-norm", "Fourier"],
    },
    {
      id: "varentropy", status: "active", years: "2025 – present",
      stage: "Manuscript in review",
      title: "Information variance & reading behavior",
      summary: "Surprisal — how unexpected a word is — is the standard predictor of how long readers linger on it. I am asking whether the variance of information, not just its mean, carries independent signal about human reading behavior.",
      areas: ["info-theory", "linguistics"],
      papers: [], presentations: [],
      tags: ["psycholinguistics", "info theory", "reading times"],
    },
    {
      id: "spacekime", status: "active", years: "2024 – present",
      stage: "In development",
      title: "Spacekime nanopore basecalling",
      summary: "Applying the Dinov–Velev spacekime framework to nanopore basecalling: re-parameterizing squiggle-to-sequence inference with kime-phase priors, aiming to recover accuracy where coverage is thin.",
      areas: ["ont", "info-theory"],
      papers: [], presentations: [],
      tags: ["ONT", "signal processing", "basecalling"],
    },
    {
      id: "mlocal", status: "active", years: "2025 – present",
      title: "Information locality as an inductive bias",
      summary: "A recreation and extension of recent work on M-local entropy, probing how tightly information is packed in natural language and whether that locality structure is something language models are predisposed to learn.",
      areas: ["info-theory", "linguistics"],
      papers: [], presentations: [],
      tags: ["info theory", "linguistics", "language models"],
    },
    {
      id: "distributome", status: "active", years: "2025 – present",
      stage: "Manuscript in review",
      title: "The Probability Distributome",
      summary: "A software and validation effort around the SOCR Distributome — the navigable graph of probability distributions and the relationships between them — pairing the interactive tool with a harness that checks its mathematics holds.",
      areas: ["genomics"],
      papers: [], presentations: [],
      tags: ["statistics", "software", "open science"],
    },
    {
      id: "lamp", status: "past", years: "2023 – 2025",
      title: "LAMP — Linear Analysis Mixed-Model Phenotyper",
      summary: "Co-developed a mixed-model phenotyper for bipolar disorder using the Prechter cohort, quantifying how medication, substance use, and comorbidities shape mood trajectories.",
      areas: ["genomics"],
      papers: ["lamp"], presentations: [],
      tags: ["R", "mixed models", "psychiatric genomics"],
    },
    {
      id: "anthrobots", status: "past", years: "2020 – 2025",
      title: "Anthrobots — autonomous biobots from human cells",
      summary: "With Gizem Gumuskaya in the Levin Lab at Tufts. Methods development and analysis for self-constructing motile biobots assembled from adult human somatic progenitor cells.",
      areas: ["morphogenesis"],
      papers: ["anthrobots-2025", "anthrobots-2024"], presentations: [],
      tags: ["synthetic morphogenesis", "image analysis"],
    },
    {
      id: "bioelec", status: "past", years: "2019 – 2021",
      title: "Bioelectricity meta-analysis",
      summary: "First-author meta-analysis aggregating bioelectric measurements across cancer, embryogenesis, and regeneration.",
      areas: ["morphogenesis"],
      papers: ["bioelec"], presentations: [],
      tags: ["meta-analysis", "bioelectricity"],
    },
    {
      id: "zelda", status: "past", years: "2021 – 2023",
      title: "Zelda & the bicoid gene",
      summary: "In the Garcia Lab at UC Berkeley. Investigated Zelda binding sites in the bicoid gene via Drosophila germline clones and GFP/mCherry fluorescence imaging.",
      areas: ["genomics", "morphogenesis"],
      papers: [], presentations: [],
      tags: ["developmental biology", "imaging"],
    },
    {
      id: "cisreg", status: "past", years: "2020 – 2022",
      title: "Coverage of cis-regulatory elements in model-organism databases",
      summary: "Computational survey of how completely major databases catalog cis-regulatory elements across model organisms, also with the Garcia Lab.",
      areas: ["genomics"],
      papers: [], presentations: [],
      tags: ["databases", "computational biology"],
    },
    {
      id: "sleep", status: "past", years: "2018",
      title: "Sleep recall bias in college students",
      summary: "Summer research with Dr. Ching-Hua Chen at IBM using random-forest regression to identify predictors of recall bias in sleep self-reporting.",
      areas: ["genomics"],
      papers: ["sleep"], presentations: [],
      tags: ["random forest", "self-report"],
    },
    {
      id: "germanic", status: "past", years: "2017 – 2020",
      title: "Prefixes in Old English, Old High German & Gothic",
      summary: "A cognate-based analysis of prefix semantics across three early Germanic languages, reconstructing meanings from distributional patterns.",
      areas: ["linguistics"],
      papers: ["germanic"], presentations: [],
      tags: ["historical linguistics", "Germanic"],
    },
  ],

  /* ---- publications (most recent first) ----------------- */
  papers: [
    {
      id: "anthrobots-2025", year: 2025,
      authors: "Gumuskaya G, Davey N, <strong>Srivastava P</strong>, Bender A, Pio-Lopez L, Hazel D, et al.",
      title: "The Morphological, Behavioral, and Transcriptomic Life Cycle of Anthrobots.",
      venue: "Advanced Science", detail: "12(31), 2025.",
      doi: "https://doi.org/10.1002/advs.202409330",
      project: "anthrobots",
    },
    {
      id: "lamp", year: 2025,
      authors: "Liu Q, <strong>Srivastava P</strong>, Rozhkov I, Farnum GA, Holmes MJ, Fritsche LG, et al.",
      title: "A Linear Analysis Mixed Model Phenotyper (LAMP) for Bipolar Disorder: Evaluating the Impact of Medication, Substance Use Disorders, and Comorbidities on Mood Trajectories.",
      venue: "medRxiv", detail: "2025.",
      doi: "",
      project: "lamp",
    },
    {
      id: "geroscience", year: 2025,
      authors: "Badenoch B, Fiehn O, Rappaport N, <strong>Srivastava P</strong>, Watanabe K, et al.",
      title: "Discrimination of normal from slow-aging mice by plasma metabolomic and proteomic features.",
      venue: "GeroScience", detail: "2025.",
      doi: "",
      project: null, area: "genomics",
    },
    {
      id: "anthrobots-2024", year: 2024,
      authors: "Gumuskaya G, <strong>Srivastava P</strong>, Cooper BG, Lesser H, Semegran B, et al.",
      title: "Motile Living Biobots Self-Construct from Adult Human Somatic Progenitor Seed Cells.",
      venue: "Advanced Science", detail: "11(4), 2303575, 2024.",
      doi: "https://doi.org/10.1002/advs.202303575",
      project: "anthrobots",
    },
    {
      id: "bioelec", year: 2021,
      authors: "<strong>Srivastava P</strong>, Kane A, Harrison C, Levin M.",
      title: "A meta-analysis of bioelectric data in cancer, embryogenesis, and regeneration.",
      venue: "Bioelectricity", detail: "3(1), 42–67, 2021.",
      doi: "https://doi.org/10.1089/bioe.2019.0034",
      project: "bioelec",
    },
    {
      id: "sleep", year: 2020,
      authors: "<strong>Srivastava P</strong>, Takegami M, Chen CH.",
      title: "Predictors of Sleep Recall Bias in College Students.",
      venue: "Center for Open Science", detail: "2020.",
      doi: "https://doi.org/10.31235/osf.io/fyc2w",
      project: "sleep",
    },
    {
      id: "germanic", year: 2020,
      authors: "<strong>Srivastava P</strong>.",
      title: "Study of Prefixes in Old English, Old High German and Gothic.",
      venue: "SocArXiv", detail: "2020.",
      doi: "https://doi.org/10.31235/osf.io/uvesa",
      project: "germanic",
    },
  ],

  /* ---- conference record (archive) ----------------------
     The 2026 season is complete. These are kept as a record on
     the publications page and the CV; they are no longer
     featured on the home page.                              */
  presentations: [
    {
      id: "biomath", year: 2026, kind: "Talk", short: "BIOMATH", conf: "BIOMATH 2026",
      full: "Int’l Conference on Mathematical Methods & Models in Biosciences",
      where: "Szeged, Hungary", when: "Jun 14 – 19, 2026",
      status: "presented",
      title: "A mathematical framework for per-read and per-sequence error characterization in single-molecule sequencing",
      project: "ont-info",
      cert: "assets/biomath_2026_certificate.pdf",
      url: "https://www.biomath.bg/2026/index.php",
    },
    {
      id: "acmbcb", year: 2026, kind: "Poster", short: "ACM-BCB", conf: "ACM-BCB 2026",
      full: "17th ACM Conference on Bioinformatics, Computational Biology & Health Informatics",
      where: "Calabria, Italy", when: "Jun 30 – Jul 3, 2026",
      status: "accepted", note: "Accepted — did not attend",
      url: "https://acm-bcb.org/",
    },
    {
      id: "focm", year: 2026, kind: "Poster", short: "FoCM", conf: "FoCM 2026",
      full: "Foundations of Computational Mathematics",
      where: "Vienna, Austria", when: "Jul 8 – 18, 2026",
      status: "presented",
      project: "collision",
      url: "https://focm2026.univie.ac.at/",
    },
    {
      id: "ecmtb", year: 2026, kind: "Poster", short: "ECMTB", conf: "ECMTB 2026",
      full: "14th European Conference on Mathematical & Theoretical Biology",
      where: "Graz, Austria", when: "Jul 13 – 17, 2026",
      status: "presented",
      url: "https://ecmtb2026.org/",
    },
  ],

  /* ---- live citation metrics (offline fallback) --------- */
  /* Mirrored from citations.json, refreshed automatically from
     Google Scholar. See note in the file header. */
  metrics: {
    source: "Google Scholar",
    profile: "https://scholar.google.com/citations?user=CP9EmAwAAAAJ&hl=en",
    updated: "2026-09-21",
    total: 171,
    hIndex: 3,
    i10Index: 3,
    perPaper: {
      "anthrobots-2024": 103,
      "bioelec": 45,
      "anthrobots-2025": 17,
      "geroscience": 3,
      "sleep": 1,
      "germanic": 1,
      "lamp": 1,
    },
  },

  /* ---- profile / links ---------------------------------- */
  profile: {
    name: "Pranjal Srivastava",
    role: "Ph.D. Candidate & M.S., Bioinformatics · Dual M.A., Linguistics",
    org: "University of Michigan, Ann Arbor",
    email: "pranjalz@umich.edu",
    scholar: "https://scholar.google.com/citations?user=CP9EmAwAAAAJ&hl=en",
    linkedin: "https://www.linkedin.com/in/pranjal-srivas/",
    github: "https://github.com/pranjal-srivas",
    cv: "assets/pranjal_srivastava_cv.pdf",
  },
};
