/* ============================================================
   Pranjal Srivastava — site data (single source of truth)
   ------------------------------------------------------------
   Everything on the site is rendered from this file by app.js:
   the home page, the research map, project cards, the
   publication list, talks and posters, the web CV, and every
   cross-link between them. To add or change something, edit it
   here once.

   Cross-links are declared one way only. A project lists its
   `areas`, `papers`, and `presentations`; the renderers build
   the reverse links, so nothing is maintained in two places.

   UNPUBLISHED WORK. A project with a `stage` is in progress or
   under review. Its summary is written at the level of the
   question and the approach: no results, no numbers, no target
   venues. Once a paper is public, add it to `papers` and say
   what it found.

   CITATIONS. `metrics` is an offline fallback mirrored from
   citations.json, which scripts/update_citations.py refreshes
   from Google Scholar. The pages load citations.json at run
   time and fall back to these values if it is unavailable.
   ============================================================ */

window.SITE = {

  /* ---- profile -------------------------------------------
     `photo` is optional: set it to an image path (for example
     "assets/portrait.jpg", square, 600px or larger) and the
     About section on the home page shows it instead of the
     monogram.                                                */
  profile: {
    name: "Pranjal Srivastava",
    role: "Ph.D. Candidate, Bioinformatics",
    org: "University of Michigan, Ann Arbor",
    location: "Ann Arbor, Michigan",
    advisors: "Brian D. Athey and Ivo D. Dinov",
    email: "pranjalz@umich.edu",
    scholar: "https://scholar.google.com/citations?user=CP9EmAwAAAAJ&hl=en",
    linkedin: "https://www.linkedin.com/in/pranjal-srivas/",
    github: "https://github.com/pranjal-srivas",
    cv: "assets/pranjal_srivastava_cv.pdf",
    photo: "",
    updated: "December 2026",
  },

  /* ---- research areas ------------------------------------
     Order here is the order on the research page and in the
     research map. Each area needs three things: an `icon`
     (a key of GLYPH in app.js), a `short` label for tight
     spaces, and an accent hue `--c-<id>` in styles.css.      */
  areas: [
    {
      id: "ont", short: "Long reads", icon: "squiggle",
      label: "Long-Read Sequencing",
      blurb: "Oxford Nanopore sequencing, from the raw current trace to the called base and the marks on it.",
    },
    {
      id: "aging", short: "Aging", icon: "clock",
      label: "Epigenetics & Aging",
      blurb: "DNA methylation, telomeres, and what a single molecule can say about age.",
    },
    {
      id: "info-theory", short: "Info theory", icon: "entropy",
      label: "Information & Decision Theory",
      blurb: "Entropy, information locality, and which decisions a measurement can actually support.",
    },
    {
      id: "privacy", short: "Privacy", icon: "shield",
      label: "Differential Privacy",
      blurb: "Releasing biomedical data without releasing the person inside it.",
    },
    {
      id: "linguistics", short: "Linguistics", icon: "glyph",
      label: "Linguistics",
      blurb: "The information structure of language, in historical Germanic and in text written by people and by models.",
    },
    {
      id: "genomics", short: "Genomics", icon: "helix",
      label: "Genomics & Biostatistics",
      blurb: "Statistical modeling of cohorts, phenotypes, and molecular data.",
    },
    {
      id: "morphogenesis", short: "Morphogenesis", icon: "cells",
      label: "Morphogenesis & Bioelectricity",
      blurb: "How cells decide what to build: bioelectric pattern and synthetic biobots.",
    },
  ],

  /* ---- projects ------------------------------------------
     status:    "active" | "past"
     stage:     optional badge for work that is not public yet
     featured:  shows the project under "Current research" on
                the home page, in array order
     short:     compact title used in the research map
     with:      optional credit line (lab, collaborators)
     years:     shown for past projects                        */
  projects: [
    {
      id: "clocks", status: "active", featured: true,
      stage: "Dissertation research",
      title: "Calibrating methylation clocks one molecule at a time",
      short: "Single-molecule methylation clocks",
      with: "Athey and Dinov Labs, University of Michigan",
      summary: "Epigenetic clocks estimate age from DNA methylation averaged over many cells, so a shift in the clock can mean that cells changed or that the mix of cells did. My dissertation asks whether neighboring marks read off the same DNA molecule can tell those sources apart, and what it takes to calibrate a nanopore measurement well enough to trust the answer.",
      areas: ["aging", "ont", "info-theory"],
      papers: [], presentations: [],
      tags: ["epigenetic clocks", "methylation", "single-molecule sequencing"],
    },
    {
      id: "channel", status: "active", featured: true,
      stage: "In development",
      title: "Joint basecalling & modification calling",
      short: "Joint base + methylation calling",
      summary: "Most nanopore pipelines decode the sequence first and ask about base modifications afterwards, as a second pass over an already lossy result. I am building a single model that reads sequence and methylation out of the raw current together, along with designed DNA standards to calibrate it across sequence contexts.",
      areas: ["ont", "info-theory"],
      papers: [], presentations: [],
      tags: ["basecalling", "methylation", "deep learning"],
    },
    {
      id: "ont-info", status: "active", featured: true,
      stage: "Manuscript in preparation",
      title: "Information-theoretic validation of long-read data",
      short: "Read-quality theory",
      summary: "What does a quality score actually promise? This work builds a mathematical framework for characterizing error per read and per sequence in single-molecule sequencing, so that quality control can rest on information theory instead of heuristic thresholds.",
      areas: ["info-theory", "ont"],
      papers: [], presentations: ["biomath", "ecmtb"],
      tags: ["quality scores", "error models", "QC"],
    },
    {
      id: "dp", status: "active", featured: true,
      title: "Differential privacy for longitudinal biomedical data",
      short: "Differential privacy for time series",
      with: "Simeone Marino and Ivo D. Dinov",
      summary: "Standard privacy mechanisms treat a time series as a bag of numbers and destroy the structure that makes it clinically useful. This line of work shapes the noise to the geometry of the signal. Two papers so far: a rule, set by the effective rank of the release, for choosing between joint and coordinate-wise Laplace noise on Fourier coefficients (IEEE Access, 2026), and the DataSifter Longitudinal Obfuscator, which releases mixed-type longitudinal records under a metric privacy guarantee (ACM JDIQ, 2026).",
      areas: ["privacy", "genomics"],
      papers: ["knorm", "dslo"], presentations: [],
      tags: ["metric privacy", "Fourier releases", "longitudinal data"],
    },
    {
      id: "collision", status: "active", featured: true,
      stage: "Preprint",
      title: "Richness is not evenness: entropy under self-training",
      short: "Rényi entropy under self-training",
      summary: "Language models trained on their own output are said to collapse, but diversity is not one number. Tracking Rényi entropies of several orders across generations of self-training shows that vocabulary can shrink while the most common words become less dominant, so richness and evenness move in opposite directions. The preprint recommends reporting an entropy profile alongside an independent quality measure.",
      areas: ["info-theory", "linguistics"],
      papers: ["richness"], presentations: ["focm"],
      tags: ["Rényi entropy", "model collapse", "language models"],
    },
    {
      id: "context", status: "active",
      stage: "In development",
      title: "How much information is in a mutation's context?",
      short: "Information in mutation context",
      summary: "Mutational signatures describe a tumor by the bases flanking each mutation. This project measures, in bits, what each additional flanking base contributes, and asks when a richer description of sequence context helps a classifier of tumor genotype and when it only adds noise.",
      areas: ["info-theory", "genomics"],
      papers: [], presentations: [],
      tags: ["mutational signatures", "cancer genomics", "compression"],
    },
    {
      id: "telomere", status: "active",
      stage: "In development",
      title: "Telomere sequencing with long reads",
      short: "Telomere sequencing",
      with: "Athey Lab, University of Michigan",
      summary: "I lead the lab's telomere sequencing work: reading individual telomeres from end to end with nanopore long reads, so that length and sequence can be measured for single chromosome ends instead of averaged over a sample.",
      areas: ["ont", "aging"],
      papers: [], presentations: [],
      tags: ["telomeres", "nanopore"],
    },
    {
      id: "ends", status: "active",
      stage: "Manuscript in preparation",
      title: "What the ends of nanopore reads reveal",
      short: "Read ends & end reasons",
      with: "Athey Lab, University of Michigan",
      summary: "Every nanopore read stops for a reason, and the sequencer records it. This project studies those end reasons and the signal in a read's final stretch: what they say about data quality, and what the standard pipeline never reports.",
      areas: ["ont"],
      papers: [], presentations: ["dcmb-2025"],
      tags: ["end reasons", "native DNA", "QC"],
    },
    {
      id: "signal-privacy", status: "active",
      stage: "In development",
      title: "Privacy of raw nanopore signal",
      short: "Nanopore signal privacy",
      with: "Athey Lab, University of Michigan",
      summary: "Can raw sequencing signal be shared without identifying the person it came from? This work examines how much a released nanopore signal reveals about its donor, and what a formal privacy guarantee for signal-level data would require.",
      areas: ["privacy", "ont"],
      papers: [], presentations: [],
      tags: ["genomic privacy", "raw signal"],
    },
    {
      id: "spacekime", status: "active",
      stage: "In development",
      title: "Spacekime analysis of nanopore signal",
      short: "Spacekime nanopore analysis",
      summary: "Applying the Dinov and Velev spacekime framework to nanopore data: asking whether the phase of the signal carries information about the underlying base beyond what its amplitude already gives.",
      areas: ["ont", "info-theory"],
      papers: [], presentations: [],
      tags: ["signal processing", "mutual information"],
    },
    {
      id: "pgx", status: "active",
      stage: "Manuscript in preparation",
      title: "Targeted long-read sequencing of pharmacogenes",
      short: "Long-read pharmacogenomics",
      with: "Athey Lab and collaborators",
      summary: "A collaborative study pairing targeted long-read sequencing (Oxford Nanopore adaptive sampling and Cas9-targeted PacBio sequencing) with pharmacometabolic profiling in breast cancer patients. I contribute analysis and manuscript work.",
      areas: ["ont", "genomics"],
      papers: [], presentations: ["omenn"],
      tags: ["pharmacogenomics", "adaptive sampling"],
    },
    {
      id: "varentropy", status: "active",
      stage: "Manuscript in review",
      title: "Information variance & reading behavior",
      short: "Information variance & reading",
      summary: "Surprisal, how unexpected a word is, is the standard predictor of how long readers linger on it. I am asking whether the variance of information, and not only its mean, carries independent signal about human reading behavior.",
      areas: ["linguistics", "info-theory"],
      papers: [], presentations: [],
      tags: ["psycholinguistics", "reading times"],
    },
    {
      id: "mlocal", status: "active",
      title: "Information locality as an inductive bias",
      short: "Information locality",
      summary: "A recreation and extension of recent work on m-local entropy, probing how tightly information is packed in language and whether that locality is something neural language models are predisposed to learn.",
      areas: ["linguistics", "info-theory"],
      papers: [], presentations: [],
      tags: ["m-local entropy", "language models"],
    },
    {
      id: "distributome", status: "active",
      stage: "Manuscript in preparation",
      title: "The Probability Distributome",
      short: "Probability Distributome",
      with: "Statistics Online Computational Resource (SOCR)",
      summary: "Software and validation work around the SOCR Distributome, a navigable graph of probability distributions and the relationships between them. I led the interactive probability calculator project in Michigan's Multidisciplinary Design Program, building tools for fitting distributions and checking goodness of fit.",
      areas: ["genomics"],
      papers: [], presentations: [],
      tags: ["statistics", "software", "open science"],
    },
    {
      id: "cisreg", status: "active",
      stage: "Manuscript in preparation",
      title: "Coverage of cis-regulatory elements in model-organism databases",
      short: "Cis-regulatory coverage",
      summary: "A computational survey of how completely the major databases catalog cis-regulatory elements across the best-studied model organisms. Begun in the Garcia Lab at UC Berkeley and now being written up.",
      areas: ["genomics"],
      papers: [], presentations: [],
      tags: ["gene regulation", "databases"],
    },

    /* ---- past ---- */
    {
      id: "lamp", status: "past", years: "2023 – 2025",
      title: "LAMP: Linear Analysis Mixed-Model Phenotyper",
      short: "LAMP phenotyper",
      with: "Athey Lab, University of Michigan",
      summary: "Co-developed a mixed-model phenotyper for bipolar disorder using the Prechter cohort, quantifying how medication, substance use, and comorbidities shape mood trajectories.",
      areas: ["genomics"],
      papers: ["lamp"], presentations: [],
      tags: ["mixed models", "psychiatric phenotyping", "R"],
    },
    {
      id: "slow-aging", status: "past", years: "2025",
      title: "Plasma signatures of slow aging in mice",
      short: "Slow-aging mice",
      summary: "Co-author on a study that discriminates normal from slow-aging mice using plasma metabolomic and proteomic features.",
      areas: ["aging", "genomics"],
      papers: ["geroscience"], presentations: [],
      tags: ["metabolomics", "proteomics"],
    },
    {
      id: "anthrobots", status: "past", years: "2020 – 2025",
      title: "Anthrobots: autonomous biobots from human cells",
      short: "Anthrobots",
      with: "Levin Lab, Tufts University, with Gizem Gumuskaya",
      summary: "Methods development and analysis for self-constructing, motile biobots assembled from adult human somatic progenitor cells.",
      areas: ["morphogenesis"],
      papers: ["anthrobots-2025", "anthrobots-2024"], presentations: [],
      tags: ["synthetic morphogenesis", "image analysis"],
    },
    {
      id: "bioelec", status: "past", years: "2019 – 2021",
      title: "Bioelectricity meta-analysis",
      short: "Bioelectricity meta-analysis",
      with: "Levin Lab, Tufts University",
      summary: "First-author meta-analysis aggregating bioelectric measurements across cancer, embryogenesis, and regeneration.",
      areas: ["morphogenesis"],
      papers: ["bioelec"], presentations: [],
      tags: ["meta-analysis", "bioelectricity"],
    },
    {
      id: "zelda", status: "past", years: "2021 – 2023",
      title: "Zelda & the bicoid gene",
      short: "Zelda & bicoid",
      with: "Garcia Lab, UC Berkeley",
      summary: "Investigated Zelda binding sites in the bicoid gene using Drosophila germline clones and GFP/mCherry fluorescence imaging.",
      areas: ["genomics", "morphogenesis"],
      papers: [], presentations: [],
      tags: ["developmental biology", "imaging"],
    },
    {
      id: "sleep", status: "past", years: "2018",
      title: "Sleep recall bias in college students",
      short: "Sleep recall bias",
      with: "IBM Research, with Ching-Hua Chen",
      summary: "Summer research using random-forest regression to identify predictors of recall bias in self-reported sleep.",
      areas: ["genomics"],
      papers: ["sleep"], presentations: [],
      tags: ["random forest", "self-report"],
    },
    {
      id: "germanic", status: "past", years: "2017 – 2020",
      title: "Prefixes in Old English, Old High German & Gothic",
      short: "Early Germanic prefixes",
      summary: "A cognate-based analysis of prefix semantics across three early Germanic languages, reconstructing meanings from distributional patterns.",
      areas: ["linguistics"],
      papers: ["germanic"], presentations: [],
      tags: ["historical linguistics", "Germanic"],
    },
  ],

  /* ---- publications --------------------------------------
     type:   "journal" | "accepted" | "preprint"
     date:   "YYYY-MM", used only for ordering and to pick the
             three newest for "Latest" on the home page
     authors use the form "Surname Initials"                   */
  papers: [
    {
      id: "richness", type: "preprint", year: 2026, date: "2026-11",
      authors: ["Srivastava P"],
      title: "Richness Is Not Evenness: Ordered Rényi Crossings under Self-Training",
      venue: "arXiv", arxiv: "2611.08892",
      doi: "https://doi.org/10.48550/arXiv.2611.08892",
      project: "collision",
    },
    {
      id: "dslo", type: "journal", year: 2026, date: "2026-12",
      authors: ["Srivastava P", "Marino S", "Dinov ID"],
      title: "The DataSifter Longitudinal Obfuscator: Metric-Differentially-Private Spectral Obfuscation of Mixed-Type Longitudinal Data",
      venue: "ACM Journal of Data and Information Quality", venueShort: "ACM JDIQ",
      doi: "https://doi.org/10.1145/3862643",
      project: "dp",
    },
    {
      id: "knorm", type: "journal", year: 2026, date: "2026-09",
      authors: ["Srivastava P", "Marino S", "Dinov ID"],
      title: "Rank-Aware Ellipsoidal Laplace Noise for Complex Fourier Releases Under Euclidean Metric Differential Privacy",
      venue: "IEEE Access", volume: "14", pages: "184370–184389",
      doi: "https://doi.org/10.1109/ACCESS.2026.3743035",
      project: "dp",
    },
    {
      id: "geroscience", type: "journal", year: 2026, date: "2025-12",
      authors: ["Badenoch B", "Fiehn O", "Rappaport N", "Srivastava P", "Watanabe K", "Chandrasekaran S", "Miller RA"],
      title: "Discrimination of normal from slow-aging mice by plasma metabolomic and proteomic features",
      venue: "GeroScience", volume: "48", issue: "5", pages: "7175–7190",
      doi: "https://doi.org/10.1007/s11357-025-02028-3",
      project: "slow-aging",
    },
    {
      id: "lamp", type: "preprint", year: 2025, date: "2025-09",
      authors: ["Liu Q", "Srivastava P", "Rozhkov I", "Farnum GA", "Holmes MJ", "Fritsche LG", "Belmonte D", "Ade A", "Sun J", "Yocum A", "McInnis M", "Baladandayuthapani V", "Athey BD"],
      title: "A Linear Analysis Mixed Model Phenotyper (LAMP) for Bipolar Disorder: Evaluating the Impact of Medication, Substance Use Disorders, and Comorbidities on Mood Trajectories",
      venue: "medRxiv",
      doi: "https://doi.org/10.1101/2025.09.06.25335235",
      project: "lamp",
    },
    {
      id: "anthrobots-2025", type: "journal", year: 2025, date: "2025-06",
      authors: ["Gumuskaya G", "Davey N", "Srivastava P", "Bender A", "Pio-Lopez L", "Hazel D", "Levin M"],
      title: "The Morphological, Behavioral, and Transcriptomic Life Cycle of Anthrobots",
      venue: "Advanced Science", volume: "12", issue: "31", pages: "2409330",
      doi: "https://doi.org/10.1002/advs.202409330",
      project: "anthrobots",
    },
    {
      id: "anthrobots-2024", type: "journal", year: 2024, date: "2023-11",
      authors: ["Gumuskaya G", "Srivastava P", "Cooper BG", "Lesser H", "Semegran B", "Garnier S", "Levin M"],
      title: "Motile Living Biobots Self-Construct from Adult Human Somatic Progenitor Seed Cells",
      venue: "Advanced Science", volume: "11", issue: "4", pages: "2303575",
      doi: "https://doi.org/10.1002/advs.202303575",
      project: "anthrobots",
    },
    {
      id: "bioelec", type: "journal", year: 2021, date: "2021-03",
      authors: ["Srivastava P", "Kane A", "Harrison C", "Levin M"],
      title: "A Meta-Analysis of Bioelectric Data in Cancer, Embryogenesis, and Regeneration",
      venue: "Bioelectricity", volume: "3", issue: "1", pages: "42–67",
      doi: "https://doi.org/10.1089/bioe.2019.0034",
      project: "bioelec",
    },
    {
      id: "sleep", type: "preprint", year: 2020, date: "2020-09",
      authors: ["Srivastava P", "Takegami M", "Chen CH"],
      title: "Predictors of Sleep Recall Bias in College Students",
      venue: "SocArXiv",
      doi: "https://doi.org/10.31235/osf.io/fyc2w",
      project: "sleep",
    },
    {
      id: "germanic", type: "preprint", year: 2020, date: "2020-08",
      authors: ["Srivastava P"],
      title: "Study of Prefixes in Old English, Old High German and Gothic",
      venue: "SocArXiv",
      doi: "https://doi.org/10.31235/osf.io/uvesa",
      project: "germanic",
    },
  ],

  /* ---- talks & posters (an archive, never a home feature) -
     role:   omit when presenting; "Co-author" otherwise
     status: "presented" | "accepted" (+ optional `note`)      */
  presentations: [
    {
      id: "biomath", year: 2026, kind: "Talk", conf: "BIOMATH 2026",
      full: "International Conference on Mathematical Methods and Models in Biosciences",
      where: "Szeged, Hungary", when: "Jun 14 – 19, 2026",
      status: "presented",
      title: "A mathematical framework for per-read and per-sequence error characterization in single-molecule sequencing",
      project: "ont-info",
      cert: "assets/biomath_2026_certificate.pdf",
      url: "https://www.biomath.bg/2026/index.php",
    },
    {
      id: "ecmtb", year: 2026, kind: "Poster", conf: "ECMTB 2026",
      full: "14th European Conference on Mathematical and Theoretical Biology",
      where: "Graz, Austria", when: "Jul 13 – 17, 2026",
      status: "presented",
      title: "A mathematical framework for per-read and per-sequence error characterization in single-molecule sequencing",
      project: "ont-info",
      url: "https://ecmtb2026.org/",
    },
    {
      id: "focm", year: 2026, kind: "Poster", conf: "FoCM 2026",
      full: "Foundations of Computational Mathematics",
      where: "Vienna, Austria", when: "Jul 8 – 18, 2026",
      status: "presented",
      title: "Collision entropy as a diagnostic for diversity loss in language models",
      project: "collision",
      url: "https://focm2026.univie.ac.at/",
    },
    {
      id: "ccmb", year: 2026, kind: "Talk", conf: "CCMB Tuesday Popup",
      full: "Biomedical Gen AI Learning Community",
      where: "University of Michigan", when: "2026",
      status: "presented",
      title: "Cross-platform integration of AI workflows for research",
    },
    {
      id: "omenn", year: 2026, kind: "Poster", role: "Co-author", conf: "Gilbert S. Omenn Symposium",
      where: "University of Michigan", when: "2026",
      status: "presented",
      title: "Targeted long-read sequencing and pharmacometabolic profiling in 75 breast cancer patients: Oxford Nanopore adaptive sampling and PacBio Cas9 targeted sequencing",
      project: "pgx",
    },
    {
      id: "acmbcb", year: 2026, kind: "Poster", conf: "ACM-BCB 2026",
      full: "17th ACM Conference on Bioinformatics, Computational Biology and Health Informatics",
      where: "Calabria, Italy", when: "Jun 30 – Jul 3, 2026",
      status: "accepted", note: "Accepted, did not attend",
      url: "https://acm-bcb.org/",
    },
    {
      id: "dcmb-2025", year: 2025, kind: "Poster", role: "Co-author", conf: "DCMB Annual Retreat 2025",
      full: "Department of Computational Medicine and Bioinformatics",
      where: "University of Michigan", when: "2025",
      status: "presented",
      title: "End reason filtering in single molecule sequencing of native DNA by Oxford Nanopore Technologies",
      project: "ends",
    },
  ],

  /* ---- web CV (cv.html) ----------------------------------
     Publications and presentations on the CV page are pulled
     from the lists above; only the sections below live here. */
  cv: {
    education: [
      {
        when: "2023 – present", what: "Ph.D. candidate in Bioinformatics",
        where: "University of Michigan, Ann Arbor",
        notes: ["Advised by Brian D. Athey and Ivo D. Dinov. Concurrent M.A. in Linguistics in progress."],
      },
      { when: "2024", what: "M.S. in Bioinformatics", where: "University of Michigan, Ann Arbor" },
      {
        when: "2022", what: "B.A. in Molecular and Cell Biology (Genetics), Statistics, and Linguistics",
        where: "University of California, Berkeley",
      },
    ],
    experience: [
      {
        when: "2023 – present", what: "Doctoral researcher",
        where: "Athey and Dinov Labs, University of Michigan",
        notes: [
          "<em>Nanopore sequencing and aging.</em> Lead the lab's telomere sequencing. Designed DNA standards to calibrate a joint sequence and methylation basecaller. Dissertation on calibrating DNA methylation clocks from single-molecule patterns.",
          "<em>Information and decision theory.</em> Spacekime analysis of nanopore signal, the information content of mutation context in tumor classification, and differential privacy methods for biomedical time series.",
          "Earlier, 2023 to 2025: led the analysis of the Prechter bipolar cohort that produced the LAMP mixed-model phenotyper.",
        ],
      },
      {
        when: "2019 – 2025", what: "Research collaborator",
        where: "Levin Lab, Tufts University",
        notes: ["Studied Anthrobots and led a meta-analysis of bioelectric measurements. Summer intern, 2022."],
      },
      {
        when: "2020 – 2023", what: "Research assistant and junior specialist",
        where: "Garcia Lab, UC Berkeley",
        notes: ["Studied Zelda binding sites in fruit flies using germline clones and fluorescence imaging. Full-time junior specialist in 2023."],
      },
      {
        when: "2018", what: "Summer research intern",
        where: "IBM Research",
        notes: ["Modeled recall bias in self-reported sleep data with Ching-Hua Chen."],
      },
    ],
    service: [
      {
        when: "2025 – 2026", what: "Project leader, Statistics Online Computational Resource (SOCR)",
        notes: ["Led the interactive probability calculator project in Michigan's Multidisciplinary Design Program. Developed tools for fitting distributions and assessing goodness of fit."],
      },
      {
        when: "2026", what: "Bioinformatics Graduate Student Association and CodeOn",
        notes: ["Co-presented the organizations' overview with Henry Li at the department retreat. Prepared introductory Python lessons for CodeOn."],
      },
      {
        when: "2018 – 2022", what: "Mathematics instructor and tutor",
        notes: ["Mathnasium, Rye, NY (2018 to 2019). Private tutoring in math and statistics (2019 to 2022)."],
      },
    ],
    honors: [
      {
        when: "2024 cohort", what: "Biomedical Informatics and Data Science Training Program Fellow",
        notes: ["University of Michigan. NIH/NIGMS T32 GM141746."],
      },
      { when: "2019", what: "National Merit Scholarship" },
    ],
    skills: "Python, R, MATLAB, statistical learning, longitudinal modeling, nanopore signal analysis, fluorescence microscopy, PCR, and gel electrophoresis.",
    languages: "Fluent in English and Hindi. Advanced Spanish. Beginning German and Old English.",
  },

  /* ---- citation metrics (offline fallback) ---------------
     Mirrored from citations.json. See the file header.       */
  metrics: {
    source: "Google Scholar",
    profile: "https://scholar.google.com/citations?user=CP9EmAwAAAAJ&hl=en",
    updated: "2026-12-15",
    total: 192,
    hIndex: 4,
    i10Index: 3,
    perPaper: {
      "anthrobots-2024": 114,
      "bioelec": 48,
      "anthrobots-2025": 21,
      "geroscience": 5,
      "lamp": 2,
      "sleep": 1,
      "germanic": 1,
      "richness": 0,
      "knorm": 0,
      "dslo": 0,
    },
  },
};
