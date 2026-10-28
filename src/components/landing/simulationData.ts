export type SubjectCategory = 'all' | 'physics' | 'biology' | 'reproduction' | 'chemistry' | 'mathematics';

export interface SimulationItem {
  id: string;
  title: string;
  subtitle: string;
  category: SubjectCategory;
  categoryLabel: string;
  badge: 'LIVE 3D' | 'UNDER DEV' | 'COMING SOON' | 'CATALOG PREVIEW' | 'LAB READY';
  status: 'Live 3D Laboratory' | 'Under Development' | 'Coming Soon' | 'Catalog Preview';
  isLive: boolean;
  isUnderDevelopment: boolean;
  statusNotice?: string;
  route: string;
  fpsBadge: string;
  views: string;
  likes: string;
  equations: string[];
  description: string;
  highlights: string[];
  targetExams: string;
  difficulty: 'Foundation' | 'Advanced' | 'Research Grade';
  stats: {
    label: string;
    value: string;
  }[];
}

export interface StoryItem {
  id: string;
  name: string;
  tag: string;
  discipline: string;
  isUnderDevelopment: boolean;
  isLive: boolean;
  ringClass: string;
  simulationId: string;
  route: string;
}

export const SUBJECT_TABS: { id: SubjectCategory; label: string; count: number }[] = [
  { id: 'all', label: 'All Disciplines', count: 17 },
  { id: 'physics', label: 'Physics & Energy Systems', count: 6 },
  { id: 'biology', label: 'Cellular & Plant Biology', count: 5 },
  { id: 'reproduction', label: 'Human Reproductive Systems', count: 3 },
  { id: 'chemistry', label: 'Chemistry & Molecular Kinetics', count: 2 },
  { id: 'mathematics', label: 'Applied Mathematics & Waves', count: 1 },
];

export const SIMULATION_STORIES: StoryItem[] = [
  {
    id: 'story-ac',
    name: 'AC Generator',
    tag: '3D Physics',
    discipline: 'Physics',
    isUnderDevelopment: false,
    isLive: true,
    ringClass: 'from-amber-400 via-rose-500 to-cyan-500',
    simulationId: 'ac-generator-3d',
    route: '/generator',
  },
  {
    id: 'story-solar',
    name: 'Solar Cell',
    tag: 'PV Electrons',
    discipline: 'Physics',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-yellow-400 via-amber-500 to-orange-500',
    simulationId: 'solar-cell-photovoltaic-3d',
    route: '#solar-cell-photovoltaic-3d',
  },
  {
    id: 'story-mitosis',
    name: 'Mitosis',
    tag: 'Under Dev',
    discipline: 'Cell Biology',
    isUnderDevelopment: true,
    isLive: true,
    ringClass: 'from-amber-500 to-yellow-600 border-dashed border-2',
    simulationId: 'mitosis-3d',
    route: '/biology',
  },
  {
    id: 'story-meiosis',
    name: 'Meiosis',
    tag: 'Under Dev',
    discipline: 'Cell Biology',
    isUnderDevelopment: true,
    isLive: true,
    ringClass: 'from-amber-500 to-yellow-600 border-dashed border-2',
    simulationId: 'meiosis-3d',
    route: '/biology',
  },
  {
    id: 'story-oogenesis',
    name: 'Oogenesis',
    tag: 'Live 3D',
    discipline: 'Reproduction',
    isUnderDevelopment: false,
    isLive: true,
    ringClass: 'from-fuchsia-500 via-rose-500 to-purple-600',
    simulationId: 'human-oogenesis-3d',
    route: '/biology',
  },
  {
    id: 'story-sperm',
    name: 'Spermatogenesis',
    tag: 'Live 3D',
    discipline: 'Reproduction',
    isUnderDevelopment: false,
    isLive: true,
    ringClass: 'from-cyan-400 via-blue-500 to-indigo-600',
    simulationId: 'human-spermatogenesis-3d',
    route: '/biology',
  },
  {
    id: 'story-male-repro',
    name: 'Male Repro',
    tag: '3.16 Anatomy',
    discipline: 'Reproduction',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-sky-400 to-blue-600 opacity-80',
    simulationId: 'human-male-reproductive-3d',
    route: '#human-male-reproductive-3d',
  },
  {
    id: 'story-flower',
    name: 'Flower Parts',
    tag: '3.12 Botany',
    discipline: 'Plant Biology',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-emerald-400 via-teal-500 to-cyan-500',
    simulationId: 'parts-of-flower-3d',
    route: '#parts-of-flower-3d',
  },
  {
    id: 'story-double-fert',
    name: 'Double Fert.',
    tag: '3.14 Embryo',
    discipline: 'Plant Biology',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-pink-400 to-rose-600 opacity-80',
    simulationId: 'double-fertilization-3d',
    route: '#double-fertilization-3d',
  },
  {
    id: 'story-fission',
    name: 'Multi-Fission',
    tag: '5 Asexual',
    discipline: 'Cell Biology',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-lime-400 to-emerald-600 opacity-80',
    simulationId: 'multiple-fission-3d',
    route: '#multiple-fission-3d',
  },
  {
    id: 'story-nuclear',
    name: 'Nuclear Plant',
    tag: '5.11 Energy',
    discipline: 'Physics',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-violet-400 to-purple-600 opacity-80',
    simulationId: 'nuclear-power-plant-3d',
    route: '#nuclear-power-plant-3d',
  },
  {
    id: 'story-hydro',
    name: 'Hydro Plant',
    tag: '5.17 Energy',
    discipline: 'Physics',
    isUnderDevelopment: false,
    isLive: false,
    ringClass: 'from-cyan-400 to-teal-600 opacity-80',
    simulationId: 'hydroelectric-power-plant-3d',
    route: '#hydroelectric-power-plant-3d',
  },
];

export const SIMULATION_CATALOG: SimulationItem[] = [
  // =========================================================================
  // 1. LIVE 3D SIMULATIONS (Available now)
  // =========================================================================
  {
    id: 'ac-generator-3d',
    title: '3D AC Generator & Electromagnetic Induction Laboratory',
    subtitle: 'Faraday-Lenz Dynamics, Slip Rings vs DC Commutators, & Live Waveform Telemetry',
    category: 'physics',
    categoryLabel: 'Physics & Electromagnetism',
    badge: 'LIVE 3D',
    status: 'Live 3D Laboratory',
    isLive: true,
    isUnderDevelopment: false,
    route: '/generator',
    fpsBadge: '60 FPS • 3D WebGL',
    views: '32.4K learners',
    likes: '2.8K',
    equations: [
      '\\mathcal{E}(t) = -N \\frac{d\\Phi_B}{dt} = \\omega N B A \\sin(\\omega t)',
      'f = \\frac{P \\cdot n}{120} \\quad (\\text{Electrical Frequency})'
    ],
    description: 'Engineering-grade 3D simulation of alternating current generation based on Faraday and Lenz laws. Features real-time 60 FPS mathematical rotor, live oscilloscope waveform telemetry, magnetic B-field flux lines, slip rings (pure AC) vs split-ring commutator (pulsating DC), multi-pole stators (2 to 8 poles), interactive component inspection, 12-stage calculation breakdowns, and What-If experimental perturbation lab.',
    highlights: [
      'Real-Time Oscilloscope Telemetry',
      'Faraday-Lenz Vector Dynamics',
      'Slip Rings vs DC Commutator',
      '2 to 8 Pole Field Geometries',
      '12-Stage Step Calculations'
    ],
    targetExams: 'JEE Main & Advanced • CBSE Class 12 • AP Physics C • College Engineering',
    difficulty: 'Advanced',
    stats: [
      { label: 'Frame Rate', value: '60 FPS' },
      { label: 'Stator Poles', value: '2 - 8 Poles' },
      { label: 'Calc Stages', value: '12 Stages' },
      { label: 'Telemetry', value: 'Live V(t)' }
    ]
  },
  {
    id: 'human-oogenesis-3d',
    title: 'Human Oogenesis & Folliculogenesis Arena',
    subtitle: 'Multi-Decade Dictyate Arrest, Acentrosomal Spindle, & Asymmetric Cytokinesis',
    category: 'reproduction',
    categoryLabel: 'Human Reproduction & Genetics',
    badge: 'LIVE 3D',
    status: 'Live 3D Laboratory',
    isLive: true,
    isUnderDevelopment: false,
    route: '/biology',
    fpsBadge: 'Live 3D • 60 FPS',
    views: '19.8K learners',
    likes: '2.4K',
    equations: [
      '\\text{Dictyate } (12\\text{--}50\\text{ yr}) \\to \\text{GVBD} \\to \\text{PB1} \\to \\text{CSF Metaphase II} \\to \\text{2PN}'
    ],
    description: 'Traverse the human female reproductive timeline spanning up to 50 years. Experience the Germinal Vesicle dictyate arrest, acentrosomal spindle morphogenesis, LH surge resumption cascade, Formin-2/Spire actin-mediated cortical translocation, asymmetric cytokinesis with first polar body (PB1) extrusion, CSF/Emi2 arrest, fertilization calcium waves, and distinct 2PN female and male pronuclei formation.',
    highlights: [
      '12-50 Year Dictyate Time-Skip',
      'Acentrosomal Spindle Self-Organization',
      'Asymmetric Polar Body Extrusion',
      'Fertilization Calcium Wave',
      'Ovarian Follicle Niche (L4)'
    ],
    targetExams: 'NEET • Medical Physiology • Embryology • MCAT',
    difficulty: 'Research Grade',
    stats: [
      { label: 'Time Span', value: '50 Years' },
      { label: 'Polar Bodies', value: 'PB1 & PB2' },
      { label: 'Spindle', value: 'Acentrosomal' },
      { label: 'Zygote Stage', value: '2PN' }
    ]
  },
  {
    id: 'human-spermatogenesis-3d',
    title: 'Human Spermatogenesis & Spermiogenesis Metamorphosis',
    subtitle: 'Blood-Testis Barrier Translocation, Protamination, & Flagellar Axoneme Motility',
    category: 'reproduction',
    categoryLabel: 'Human Reproduction & Genetics',
    badge: 'LIVE 3D',
    status: 'Live 3D Laboratory',
    isLive: true,
    isUnderDevelopment: false,
    route: '/biology',
    fpsBadge: 'Live 3D • 60 FPS',
    views: '17.3K learners',
    likes: '2.1K',
    equations: [
      '\\text{Basal Compartment} \\xrightarrow{\\text{Claudin-11}} \\text{Adluminal Niche} \\to 4 \\times (1n, 1C)'
    ],
    description: 'Track human sperm production within the testicular architecture. Trace spermatogonia self-renewal in the basal niche, translocation across Sertoli cell tight junctions of the Blood-Testis Barrier (BTB) into the immunologically isolated adluminal niche, symmetric meiotic division into 4 round spermatids, and cytological metamorphosis: acrosome cap formation, histone-to-protamine nuclear hyper-condensation, and active sinusoidal 9+2 flagellar motility.',
    highlights: [
      'Blood-Testis Barrier Translocation',
      'Seminiferous Tubule Architecture',
      'Histone-to-Protamine Transition',
      '9+2 Axoneme Flagellar Motility',
      'Residual Body Phagocytosis'
    ],
    targetExams: 'NEET • Andrology • Medical Histology • CBSE Biology',
    difficulty: 'Research Grade',
    stats: [
      { label: 'Gametes', value: '4 Haploid' },
      { label: 'Axoneme', value: '9+2 Doublets' },
      { label: 'Condensation', value: '6-Fold' },
      { label: 'Cycle Time', value: '74 Days' }
    ]
  },

  // =========================================================================
  // 2. SIMULATIONS UNDER DEVELOPMENT (Mitosis & Meiosis as requested)
  // =========================================================================
  {
    id: 'mitosis-3d',
    title: 'Mitosis — Somatic Cell Division & Chromosome Dynamics',
    subtitle: 'Equational Karyokinesis, 46 Metaphase Chromatids, & Spindle Assembly Checkpoint',
    category: 'biology',
    categoryLabel: 'Cellular Biology',
    badge: 'UNDER DEV',
    status: 'Under Development',
    isLive: true,
    isUnderDevelopment: true,
    statusNotice: 'Under Active Biological Modeling: Code+ Academy computational biology lab is currently fine-tuning continuous 3D chromosome kinematics and astral ray transitions. Preview testbed available.',
    route: '/biology',
    fpsBadge: 'Active R&D • Beta Testbed',
    views: '28.1K learners',
    likes: '3.1K',
    equations: [
      '2n = 46, 2C \\to 2n = 46, 4C \\to 2 \\times (2n = 46, 2C)',
      '\\text{SAC Gate: Mad2-Cdc20} \\xrightarrow{\\text{All Bioriented}} \\text{APC/C Active} \\to \\text{Cleavage}'
    ],
    description: 'High-fidelity simulation of somatic equational cell division. Models centrosome duplication and migration, nuclear envelope breakdown, 46 individual condensed chromatid pairs, kinetochore biorientation along the metaphase equatorial plate, Spindle Assembly Checkpoint (SAC), synchronous separase-mediated cohesin cleavage, and contractile ring actin-myosin furrow cytokinesis.',
    highlights: [
      '46 Replicated Sister Chromatids',
      'Spindle Assembly Checkpoint (SAC)',
      'Synchronous Centromeric Cleavage',
      'Actin-Myosin Cytokinetic Ingress',
      '12-Level Semantic Zoom (L0 - L11)'
    ],
    targetExams: 'NEET • CBSE Class 11 • AP Biology • Medical Cytology',
    difficulty: 'Advanced',
    stats: [
      { label: 'Chromosomes', value: '46 Pairs' },
      { label: 'Checkpoint', value: 'SAC Gate' },
      { label: 'Status', value: 'Under Dev' },
      { label: 'Reversibility', value: 'Continuous' }
    ]
  },
  {
    id: 'meiosis-3d',
    title: 'Meiosis — Germline Reductional Division & Genetic Recombination',
    subtitle: '23 Bivalents, Synaptonemal Zippering, Reciprocal Chiasmata, & Shugoshin Protection',
    category: 'biology',
    categoryLabel: 'Cellular Biology',
    badge: 'UNDER DEV',
    status: 'Under Development',
    isLive: true,
    isUnderDevelopment: true,
    statusNotice: 'Under Active Biological Modeling: Code+ Academy team is calibrating two-step cohesin cleavage (arm vs centromere REC8) and 23-bivalent crossover exchange. Preview testbed available.',
    route: '/biology',
    fpsBadge: 'Active R&D • Beta Testbed',
    views: '26.9K learners',
    likes: '2.9K',
    equations: [
      '2n = 46, 4C \\xrightarrow{\\text{Meiosis I}} 2 \\times (1n = 23, 2C) \\xrightarrow{\\text{Meiosis II}} 4 \\times (1n = 23, 1C)',
      '\\text{Two-Step REC8 Cleavage: } \\text{Arm (MI)} \\; vs \\; \\text{Centromere (MII with Sgo1-PP2A)}'
    ],
    description: 'Masterclass reductional division architecture. Detailed 5 sub-stages of Prophase I: Leptotene chromatin condensation, Zygotene transverse synaptonemal complex zippering, Pachytene reciprocal crossovers with swapped chromatid colors, Diplotene chiasmata unveiling, and Diakinesis terminalization. Followed by homolog segregation in Anaphase I and equational division in Meiosis II.',
    highlights: [
      '23 Homologous Bivalents (Tetrads)',
      'Continuous Synaptonemal Zippering',
      'Reciprocal Chromatid Color Swapping',
      'Shugoshin Sgo1-PP2A Centromere Shield',
      'Interkinesis DNA Replication Lock'
    ],
    targetExams: 'NEET • CBSE Class 11/12 • AP Biology • Human Genetics',
    difficulty: 'Research Grade',
    stats: [
      { label: 'Bivalents', value: '23 Tetrads' },
      { label: 'Cohesin Step', value: 'Arm & Centromere' },
      { label: 'Status', value: 'Under Dev' },
      { label: 'Daughter Cells', value: '4 Non-Identical' }
    ]
  },

  // =========================================================================
  // 3. CURRICULUM MODULES COMING SOON (Requested by User)
  // =========================================================================
  {
    id: 'solar-cell-photovoltaic-3d',
    title: 'Solar Cell — Photovoltaic Energy Conversion & Electron-Hole Dynamics',
    subtitle: 'Incident Sunlight Photons, Silicon Covalent Bond Cleavage, & Depletion Field Drift',
    category: 'physics',
    categoryLabel: 'Semiconductor Physics & Energy',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#solar-cell-photovoltaic-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '34.8K views',
    likes: '3.4K',
    equations: [
      'h\\nu \\ge E_g \\; (1.12\\text{ eV for Si}) \\implies \\text{Covalent Bond Cleavage} \\to e^- + h^+',
      'I = I_{ph} - I_0 \\left[\\exp\\left(\\frac{qV}{n k_B T}\\right) - 1\\right] \\quad (\\text{Photovoltaic I-V Curve})'
    ],
    description: 'Microscopic and circuit-level 3D visualization of solar photovoltaic electricity generation. Watch sunlight photons (hν) penetrate the anti-reflective textured silicon surface into the thin n-type emitter and thicker p-type base. When photon energy exceeds the silicon bandgap (Eg = 1.12 eV), valence electrons break free from covalent bonds, generating mobile electron-hole (e- - h+) pairs. Witness the built-in electric field of the p-n depletion region sweep electrons to the top silver finger contacts and holes to the back metal electrode, generating a photovoltage and external direct current through a connected load.',
    highlights: [
      'Sunlight Photon Wavepackets (hν ≥ Eg)',
      'Silicon Crystal Covalent Bond Cleavage',
      'Electron-Hole (e- / h+) Pair Generation',
      'Built-in Depletion Electric Field Separation',
      'External Circuit Electron Flow & I-V Curve'
    ],
    targetExams: 'CBSE Class 10 Ch 14 • Class 12 Semiconductors • NEET & JEE Main Physics',
    difficulty: 'Advanced',
    stats: [
      { label: 'Bandgap Eg', value: '1.12 eV (Si)' },
      { label: 'Mechanism', value: 'p-n Photovoltaic' },
      { label: 'Charge Drift', value: 'Built-in E-Field' },
      { label: 'Status', value: 'Coming Soon' }
    ]
  },
  {
    id: 'nuclear-power-plant-3d',
    title: '5.11 Schematic Diagram of Nuclear Power Plant',
    subtitle: 'Controlled Fission Reactor, Cadmium Rods, Heavy Water Moderator, & Steam Turbines',
    category: 'physics',
    categoryLabel: 'Nuclear & Thermal Physics',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#nuclear-power-plant-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '25.7K views',
    likes: '2.3K',
    equations: [
      '^{235}_{92}\\text{U} + ^1_0n \\to ^{141}_{56}\\text{Ba} + ^{92}_{36}\\text{Kr} + 3 ^1_0n + 200\\text{ MeV}',
      'k_{\\text{eff}} = \\frac{\\text{Neutrons produced}}{\\text{Neutrons absorbed + lost}} = 1.000 \\quad (\\text{Criticality})'
    ],
    description: 'Full-scale 3D industrial engineering cutaway of a nuclear fission reactor power station (PWR / PHWR). Inspect fuel rod assemblies containing enriched UO2 pellets, neutron moderator (heavy water / graphite) thermalizing fast neutrons to 0.025 eV, neutron-absorbing control rods (boron carbide / cadmium) regulating effective multiplication factor k_eff, pressurized primary coolant circuit at 155 bar, steam generator U-tube heat exchanger, high/low pressure multi-stage steam turbines driving synchronous 3-phase AC generators, condenser cooling water cycle, and thick reinforced containment shielding.',
    highlights: [
      'Interactive Cadmium Control Rod Insertion',
      'Isolated Primary Coolant & Secondary Steam Loops',
      'Neutron Thermalization & Controlled Fission',
      'Multi-Stage Steam Turbine Thermodynamic Cycle',
      'Containment Shielding & Cooling Towers'
    ],
    targetExams: 'CBSE Class 10 Ch 14 • Class 12 Physics Ch 13 • JEE Main Physics',
    difficulty: 'Advanced',
    stats: [
      { label: 'Fuel Core', value: 'U-235 Fission' },
      { label: 'Moderator', value: 'D2O / Graphite' },
      { label: 'Thermal Output', value: '3,000 MWth' },
      { label: 'Status', value: 'Coming Soon' }
    ]
  },
  {
    id: 'hydroelectric-power-plant-3d',
    title: '5.17 Schematic Diagram of Hydroelectric Power Plant',
    subtitle: 'Gravitational Potential Head, Penstock Velocity Hydraulics, & Francis Turbine Induction',
    category: 'physics',
    categoryLabel: 'Fluid Dynamics & Renewable Energy',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#hydroelectric-power-plant-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '21.4K views',
    likes: '1.9K',
    equations: [
      'P = \\eta \\cdot \\rho \\cdot g \\cdot Q \\cdot H \\quad (\\text{Electrical Power Output})',
      'v = \\sqrt{2gH} \\quad (\\text{Torricelli Theoretical Penstock Velocity})'
    ],
    description: 'Physical hydrodynamic 3D simulation of a high-head hydroelectric dam and generating station. Trace water flowing from the elevated reservoir through trash racks, control intake sluice gates, and high-pressure steel penstocks where gravitational potential energy converts into kinetic velocity head. Observe the spiral scroll casing directing water across adjustable wicket gates onto Francis / Pelton turbine runner blades, the shaft torque driving an electromagnetic synchronous alternator with rotating exciter poles, and energy evacuation through the draft tube into the tailrace.',
    highlights: [
      'Reservoir Gravitational Potential Head (H)',
      'Penstock Pressure Gradients & Water Hammer',
      'Adjustable Wicket Gate Flow Regulation (Q)',
      'Francis / Pelton Runner Blade Dynamics',
      'Faraday Electromagnetic Alternator Rotor'
    ],
    targetExams: 'CBSE Class 10 Ch 14 • Class 11 Fluid Dynamics • JEE Physics',
    difficulty: 'Foundation',
    stats: [
      { label: 'Efficiency', value: 'η ≈ 90%' },
      { label: 'Turbine Type', value: 'Francis / Kaplan' },
      { label: 'Energy Source', value: 'Gravitational Head' },
      { label: 'Status', value: 'Coming Soon' }
    ]
  },
  {
    id: 'parts-of-flower-3d',
    title: '3.12 Parts of Flower — 3D Angiosperm Floral Morphology',
    subtitle: 'Calyx, Corolla, Dithecous Androecium Microsporangia, & Multicarpellary Gynoecium',
    category: 'biology',
    categoryLabel: 'Plant Biology & Morphology',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#parts-of-flower-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '22.8K views',
    likes: '2.1K',
    equations: [
      '\\text{Floral Formula: } \\% \\; \\mathbf{O}_{\\top} \\; \\text{K}_{(5)} \\; \\text{C}_{1+2+(2)} \\; \\text{A}_{(9)+1} \\; \\underline{\\text{G}}_1',
      '\\text{Whorls: } \\text{Calyx (Sepals)} + \\text{Corolla (Petals)} + \\text{Androecium} + \\text{Gynoecium}'
    ],
    description: 'Photorealistic 3D anatomical model and cross-sectional dissection of a typical angiospermic flower. Interactively isolate non-essential accessory whorls (calyx sepals and corolla petals with valvate, twisted, and vexillary aestivations) and essential reproductive whorls: Dithecous bilobed anthers showing microsporangia wall layers (epidermis, endothecium, middle layers, nutritive tapetum), and gynoecium carpels showing sticky receptive stigma, hollow/solid style, and ovary housing anatropous ovules with embryo sacs.',
    highlights: [
      'Interactive 4-Whorl Dissection Tool',
      'Dithecous Tetrasporangiate Anther Anatomy',
      'Tapetum Nutrition & Pollen Exine Structure',
      'Anatropous Ovule & Integument Layers',
      'Floral Diagram & Formula Generator'
    ],
    targetExams: 'CBSE Class 10 Ch 8 • Class 12 Ch 2 • NEET Botany',
    difficulty: 'Foundation',
    stats: [
      { label: 'Whorls', value: '4 Complete' },
      { label: 'Anther Lobe', value: 'Dithecous 4-Locular' },
      { label: 'Ovule Type', value: 'Anatropous' },
      { label: 'Status', value: 'Coming Soon' }
    ]
  },
  {
    id: 'double-fertilization-3d',
    title: '3.14 Double Fertilization in Angiosperms',
    subtitle: 'Chemotropic Siphonogamy, Syngamy (2n Zygote), & Triple Fusion (3n PEN Endosperm)',
    category: 'biology',
    categoryLabel: 'Plant Embryology',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#double-fertilization-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '24.5K views',
    likes: '2.6K',
    equations: [
      '\\text{Syngamy: } \\text{Male Gamete } (1n) + \\text{Egg Cell } (1n) \\to \\text{Diploid Zygote } (2n)',
      '\\text{Triple Fusion: } \\text{Male Gamete } (1n) + \\text{Central Polar Nuclei } (2n) \\to \\text{PEN } (3n)'
    ],
    description: 'High-magnification microscopic 3D journey through double fertilization, unique to flowering plants. Follow pollen tube germination on the receptive stigma, chemotropic tip growth directed by calcium gradients through the style, entrance via the micropyle guided by the filiform apparatus of synergids, degenerative rupture of one synergid, and dual gamete discharge: first male gamete fuses with the egg nucleus (syngamy producing embryo), while the second male gamete migrates and fuses with the diploid central cell containing 2 polar nuclei (triple fusion producing nutritive triploid endosperm).',
    highlights: [
      'Chemotropic Pollen Tube Siphonogamy',
      'Filiform Apparatus Guidance Mechanism',
      'Syngamy (Generative True Fertilization)',
      'Triple Fusion (Vegetative Fertilization)',
      'Post-Fertilization Endosperm Development'
    ],
    targetExams: 'CBSE Class 12 Biology • NEET UG • AP Biology Botany',
    difficulty: 'Advanced',
    stats: [
      { label: 'Gametes', value: '2 Non-Motile' },
      { label: 'Fusions', value: 'Double (Syngamy + PEN)' },
      { label: 'Endosperm', value: 'Triploid 3n' },
      { label: 'Status', value: 'Coming Soon' }
    ]
  },
  {
    id: 'multiple-fission-3d',
    title: '5 Multiple Fission — Encystment & Repeated Karyokinesis',
    subtitle: 'Amoebic Sporulation & Malarial Plasmodium Schizogony Dynamics',
    category: 'biology',
    categoryLabel: 'Cellular Biology',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#multiple-fission-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '16.4K views',
    likes: '1.4K',
    equations: [
      '\\text{Parent Amoeba} \\xrightarrow{\\text{Adverse Factors}} \\text{3-Layer Chitin Cyst} \\to n \\times \\text{Amoebulae}',
      '\\text{Plasmodium Schizont: } 1 \\times \\text{Trophozoite} \\to 12\\text{--}24 \\times \\text{Merozoites}'
    ],
    description: 'Interactive cytological exploration of asexual multiple fission in Protozoa. Step through unfavorable environmental conditions triggering Amoeba three-layered protective cyst formation, rapid successive karyokinesis without intervening cytokinesis, and synchronous cytoplasmic division producing hundreds of pseudopodiospores (amoebulae) released upon cyst wall rupture. Also models intra-erythrocytic schizogony in Plasmodium vivax with hemoglobin digestion and synchronous merozoite bursting.',
    highlights: [
      'Three-Layered Chitinous Cyst Formation',
      'Repeated Nuclear Karyokinesis Without Cytokinesis',
      'Simultaneous Cytoplasmic Cleavage',
      'Malarial Schizont Hemozoin Production',
      'Rupture Dynamics & Merozoite Release'
    ],
    targetExams: 'CBSE Class 10 Ch 8 • Class 12 Ch 1 • NEET Biology',
    difficulty: 'Foundation',
    stats: [
      { label: 'Organisms', value: 'Amoeba & Plasmodium' },
      { label: 'Daughters', value: '100s Simultaneously' },
      { label: 'Status', value: 'Coming Soon' },
      { label: 'Mode', value: 'Asexual Fission' }
    ]
  },
  {
    id: 'human-male-reproductive-3d',
    title: '3.16 Male Reproductive System of Human',
    subtitle: 'Extra-Abdominal Scrotal Architecture, Accessory Glands, & Urogenital Pathway',
    category: 'reproduction',
    categoryLabel: 'Human Reproduction & Anatomy',
    badge: 'COMING SOON',
    status: 'Coming Soon',
    isLive: false,
    isUnderDevelopment: false,
    route: '#human-male-reproductive-3d',
    fpsBadge: 'Coming Soon • 3D Spec',
    views: '29.3K views',
    likes: '2.7K',
    equations: [
      '\\Delta T = T_{\\text{body}} - T_{\\text{scrotal}} = 2.0^\\circ\\text{C to } 2.5^\\circ\\text{C} \\quad (\\text{Thermoregulation})',
      '\\text{Ejaculate: } \\text{Sperm } (10\\%) + \\text{Seminal Fluid } (60\\%) + \\text{Prostate Fluid } (30\\%)'
    ],
    description: 'Surgically accurate 3D anatomical walkthrough of the human male reproductive system. Explore the extra-abdominal scrotum and dartos/cremasteric thermoregulation, testicular lobules containing 1-3 seminiferous tubules, rete testis, vasa efferentia, caput/corpus/cauda epididymis for physiological sperm maturation and motility acquisition, ascending vas deferens through the inguinal canal, ejaculatory ducts, seminal vesicles (fructose, prostaglandins, clotting proteins), alkaline prostate gland, bulbourethral (Cowper\'s) lubricating glands, and erectile penile tissue (corpora cavernosa & corpus spongiosum).',
    highlights: [
      'Dartos & Cremasteric Thermoregulation',
      'Complete Duct System Pathway (Testis to Urethra)',
      'Accessory Glands Secretory Chemistry',
      'Epididymal Maturation & Capacitation Site',
      'Erectile Tissue Hemodynamics'
    ],
    targetExams: 'CBSE Class 10 Ch 8 • Class 12 Ch 3 • NEET Human Anatomy & Physiology',
    difficulty: 'Advanced',
    stats: [
      { label: 'Thermoregulation', value: '2 - 2.5°C Lower' },
      { label: 'Duct Length', value: '6m Epididymis' },
      { label: 'Glands', value: '3 Accessory Types' },
      { label: 'Status', value: 'Coming Soon' }
    ]
  },

  // =========================================================================
  // 4. FOUNDATION & ADVANCED CATALOG PREVIEWS
  // =========================================================================
  {
    id: 'lorentz-cyclotron-preview',
    title: 'Lorentz Force & Cyclotron Particle Accelerator',
    subtitle: 'Relativistic Charged Particle Helical Motion in Crossed Electric & Magnetic Fields',
    category: 'physics',
    categoryLabel: 'Physics & Electromagnetism',
    badge: 'CATALOG PREVIEW',
    status: 'Catalog Preview',
    isLive: false,
    isUnderDevelopment: false,
    route: '#catalog',
    fpsBadge: 'Mathematical Spec',
    views: '14.2K views',
    likes: '1.5K',
    equations: [
      '\\mathbf{F} = q(\\mathbf{E} + \\mathbf{v} \\times \\mathbf{B}), \\quad \\omega_c = \\frac{qB}{m}'
    ],
    description: 'Simulation of relativistic charged particle motion in orthogonal electric and magnetic fields. Trace helical particle spiraling across magnetic Dees, high-frequency alternating accelerating RF electric gap potentials, cyclotron resonance frequencies, and relativistic energy gain.',
    highlights: [
      'Crossed Field Vector Dynamics',
      'Spiral Path Integration',
      'Relativistic Mass Correction',
      'RF Gap Phase Acceleration'
    ],
    targetExams: 'JEE Advanced • AP Physics • University Particle Physics',
    difficulty: 'Advanced',
    stats: [
      { label: 'Fields', value: 'Crossed E & B' },
      { label: 'Resonance', value: 'Cyclotron' },
      { label: 'Relativity', value: 'Lorentz Boost' },
      { label: 'Trajectories', value: '3D Helical' }
    ]
  },
  {
    id: 'rlc-resonator-preview',
    title: 'RLC Resonant Circuit & Damped Harmonic Oscillator',
    subtitle: 'Second-Order Differential Dynamics, Dynamic Phasors, & Impedance Resonance',
    category: 'physics',
    categoryLabel: 'Physics & Electromagnetism',
    badge: 'CATALOG PREVIEW',
    status: 'Catalog Preview',
    isLive: false,
    isUnderDevelopment: false,
    route: '#catalog',
    fpsBadge: 'Mathematical Spec',
    views: '12.8K views',
    likes: '1.2K',
    equations: [
      'L\\frac{d^2q}{dt^2} + R\\frac{dq}{dt} + \\frac{q}{C} = V(t), \\quad Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}'
    ],
    description: 'Second-order dynamic simulation of series and parallel RLC electrical circuits. Observe underdamped, critically damped, and overdamped transient states, phasor diagram rotations, impedance frequency resonance peaks, and energy exchange between inductor magnetic and capacitor electric fields.',
    highlights: [
      'Dynamic Phasor Rotator',
      'Transient Envelope Curve',
      'Quality Factor Q Tuning',
      'Inductor/Capacitor Energy Oscillations'
    ],
    targetExams: 'JEE Main • AP Physics C • Electrical Engineering 101',
    difficulty: 'Foundation',
    stats: [
      { label: 'States', value: '3 Damping Regimes' },
      { label: 'Diagrams', value: 'Rotating Phasors' },
      { label: 'Resonance', value: 'f_0 Tuning' },
      { label: 'Equations', value: 'ODE 2nd-Order' }
    ]
  },
  {
    id: 'maxwell-boltzmann-preview',
    title: 'Maxwell-Boltzmann Molecular Speed Distribution',
    subtitle: 'Statistical Mechanics, Kinetic Molecular Theory, & Elastic Collisions',
    category: 'chemistry',
    categoryLabel: 'Chemistry & Molecular Kinetics',
    badge: 'CATALOG PREVIEW',
    status: 'Catalog Preview',
    isLive: false,
    isUnderDevelopment: false,
    route: '#catalog',
    fpsBadge: 'Mathematical Spec',
    views: '11.5K views',
    likes: '980',
    equations: [
      'f(v) = 4\\pi \\left(\\frac{m}{2\\pi k_B T}\\right)^{3/2} v^2 \\exp\\left(-\\frac{mv^2}{2k_B T}\\right)'
    ],
    description: 'Kinetic molecular theory simulation tracking thousands of ideal gas particles colliding elastically within a 3D thermal chamber. Observe real-time statistical velocity histograms shifting toward higher energy as temperature increases, validating Maxwell-Boltzmann probability distributions and root-mean-square velocities.',
    highlights: [
      'Real-time Collision Mechanics',
      'Live Statistical Histograms',
      'Temperature Distribution Shift',
      'Effusion & Diffusion Modeling'
    ],
    targetExams: 'JEE Chemistry • NEET • AP Chemistry • Thermodynamics',
    difficulty: 'Advanced',
    stats: [
      { label: 'Particles', value: '5,000+' },
      { label: 'Kinetic Model', value: 'Elastic Hard-Sphere' },
      { label: 'Histograms', value: 'Real-Time' },
      { label: 'Metrics', value: 'v_mp, v_avg, v_rms' }
    ]
  },
  {
    id: 'reaction-kinetics-preview',
    title: 'Chemical Reaction Kinetics & Arrhenius Activation Energy',
    subtitle: 'Collision Theory, Transition State Energy Barriers, & Catalytic Acceleration',
    category: 'chemistry',
    categoryLabel: 'Chemistry & Molecular Kinetics',
    badge: 'CATALOG PREVIEW',
    status: 'Catalog Preview',
    isLive: false,
    isUnderDevelopment: false,
    route: '#catalog',
    fpsBadge: 'Mathematical Spec',
    views: '10.2K views',
    likes: '870',
    equations: [
      'k = A \\exp\\left(-\\frac{E_a}{RT}\\right), \\quad v = \\frac{V_{\\max}[S]}{K_m + [S]}'
    ],
    description: 'Microscopic collision theory simulation of bimolecular reactions. Witness molecular collisions, steric orientation requirements, transition state activation barriers ($E_a$), and the catalytic acceleration effect of inorganic catalysts and biological enzymes.',
    highlights: [
      'Transition State Energy Profile',
      'Molecular Steric Alignment',
      'Enzyme Active Site Kinetics',
      'Arrhenius Temperature Sensitivity'
    ],
    targetExams: 'CBSE Class 12 • JEE Main • NEET • AP Chemistry',
    difficulty: 'Foundation',
    stats: [
      { label: 'Energy Barrier', value: 'Activation E_a' },
      { label: 'Catalysis', value: 'Inorganic & Enzyme' },
      { label: 'Rate Laws', value: '0th, 1st, 2nd Order' },
      { label: 'Coordinates', value: 'Reaction Potential' }
    ]
  },
  {
    id: 'fourier-transform-preview',
    title: 'Fourier Harmonic Transform & Waveform Decomposition',
    subtitle: 'Epicyclic Rotating Vectors, Spectral Harmonics, & Signal Synthesis',
    category: 'mathematics',
    categoryLabel: 'Applied Mathematics & Waves',
    badge: 'CATALOG PREVIEW',
    status: 'Catalog Preview',
    isLive: false,
    isUnderDevelopment: false,
    route: '#catalog',
    fpsBadge: 'Mathematical Spec',
    views: '15.7K views',
    likes: '1.8K',
    equations: [
      'f(t) = \\frac{a_0}{2} + \\sum_{n=1}^\\infty \\left[ a_n \\cos(n\\omega t) + b_n \\sin(n\\omega t) \\right]'
    ],
    description: 'Interactive visualization of decomposing arbitrary periodic wave profiles (square, sawtooth, triangle, ECG) into infinite sums of sinusoidal harmonics. Watch mechanical epicycle rotating vectors draw waveforms in real time, connecting time-domain and frequency-domain representations.',
    highlights: [
      'Rotating Epicycle Geometry',
      'Time vs Frequency Spectrum',
      'Gibbs Phenomenon Explorer',
      'Harmonic Audio Feedback'
    ],
    targetExams: 'Engineering Mathematics • Signal Analysis • Advanced Physics',
    difficulty: 'Research Grade',
    stats: [
      { label: 'Decomposition', value: 'Infinite Series' },
      { label: 'Domains', value: 'Time & Frequency' },
      { label: 'Geometry', value: 'Epicyclic Vectors' },
      { label: 'Waveforms', value: 'Arbitrary Periodic' }
    ]
  }
];
