"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Shield,
  ShieldCheck,
  Award,
  Clock,
  CheckCircle,
  Mail,
  Phone,
  MapPin,
  Menu,
  X,
  Beaker,
  Factory,
  Globe,
  Target,
  Users,
  TrendingUp,
  Armchair,
  TreeDeciduous,
  Trees,
  Layers,
  Droplet,
  Mountain,
  Building2,
  Settings,
  Blocks,
  Sofa,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  PhoneCall,
  FileText,
  Check,
  Scale,
  Microscope,
  Cpu,
  Sparkles,
  ClipboardCheck,
  BadgeCheck,
  CheckCircle2,
  Boxes,
  Truck,
  PackageCheck,
  Flame,
  Activity,
  Zap,
  BookOpen,
  ArrowUpRight,
  QrCode,
  Calendar,
} from "lucide-react";

// Homepage FAQ Dataset
const homeFaqs = [
  {
    id: 1,
    category: "Services & Scope",
    q: "What materials and industrial products does MQTL test?",
    a: "Minu Quality Testing Laboratories (MQTL) provides comprehensive physical, mechanical, and chemical testing services across key manufacturing and construction sectors:\n\n• Wood & Timber: Moisture content, density, compressive strength parallel and perpendicular to grain, static bending, and shear resistance.\n• Plywood & Panel Boards: Boiling water resistance, adhesive bond shear strength, moisture absorption, and flexural modulus across commercial, moisture-resistant, and marine grades.\n• Water Quality: Potability analysis for drinking water, suitability for concrete mixing and curing, pH, TDS, hardness, alkalinity, and chemical assays.\n• Furniture & Architectural Hardware: Durability, cyclic fatigue endurance, and load-bearing capacity for tables, office seating, drawer slides, and architectural hinges.\n• Civil Construction Materials: Compressive strength of cement mortar cubes, setting time, soundness, concrete paver blocks, construction aggregates, and geotechnical soil testing.",
  },
  {
    id: 2,
    category: "Sample Submission",
    q: "Where is MQTL located and how can clients submit their samples?",
    a: "Our testing facility is conveniently located at Plot No. 79, Sector 155, Noida, Gautam Buddha Nagar, Uttar Pradesh – 201310. Clients across Delhi NCR, Greater Noida, and all Indian states can submit samples directly at our laboratory or send them via reliable courier and cargo services. We recommend contacting our laboratory team prior to dispatch to ensure proper sample sizing, protective packaging, and submission paperwork.",
  },
  {
    id: 3,
    category: "Reporting & Certificates",
    q: "How are laboratory test reports verified and delivered to clients?",
    a: "Every laboratory test report undergoes rigorous multi-tier verification by qualified quality technicians before release. Reports are issued in tamper-evident digital formats featuring verified parameters and complete sample traceability, with physical certified copies available upon request.",
  },
  {
    id: 4,
    category: "Quality Standards",
    q: "Are testing procedures aligned with national and industrial quality standards?",
    a: "Yes. Testing at MQTL follows standard testing methods referencing established national and industrial specifications for drinking water, concrete mixing water, plywood, timber, cement, and aggregates. Every verified laboratory test report clearly cites the applicable test method, observed parameters, and technical reference benchmarks.",
  },
  {
    id: 5,
    category: "Sample Submission",
    q: "What are the recommended guidelines for sample collection and packaging?",
    a: "To ensure reliable, representative test outcomes, follow these material-specific sampling guidelines:\n\n• Water Samples: Collect 1 to 2 liters in clean, sealed polyethylene or glass containers, filled with minimal air headspace to prevent carbon dioxide absorption, and dispatch promptly.\n• Wood & Plywood: Prepare test specimens to dimensions required by the applicable test procedure, ensuring test sections are free from shipping cracks or defect knots.\n• Cement & Aggregates: Secure samples in heavy-duty, airtight moisture-proof bags to prevent premature hydration or environmental contamination.\n• Hardware & Furniture: Submit complete, unaltered production units along with standard fastening accessories.",
  },
  {
    id: 6,
    category: "Water Testing",
    q: "How does drinking water testing differ from concrete mixing water testing?",
    a: "The two tests serve entirely distinct technical and regulatory purposes:\n\n• Drinking Water: Focuses on human health and potability. The acceptable pH range is strictly 6.5 to 8.5 (with no relaxation permitted), evaluated alongside thresholds for Total Dissolved Solids (TDS), total hardness, alkalinity, toxic heavy metals, and microbiological indicators.\n• Concrete Mixing Water: Focuses on cement hydration and concrete structural durability. It mandates a minimum pH of 6.0 and enforces limits on suspended solids, organic matter, inorganic solids, sulfates, and chlorides to prevent delayed setting times, reduced compressive strength, and corrosion of reinforcement steel.",
  },
  {
    id: 7,
    category: "Reports & Quotes",
    q: "How are verified test reports delivered, and can they be authenticated?",
    a: "Once analysis is completed and verified by our laboratory in-charge, test reports are generated and promptly shared as secure digital PDF documents via email. Stamped and signed hard copies from our laboratory are also available for collection or dispatch upon request for internal quality assurance, client documentation, and project records.",
  },
  {
    id: 8,
    category: "Reports & Quotes",
    q: "Does MQTL offer corporate agreements or bulk testing contracts for contractors?",
    a: "Yes. MQTL regularly partners with real estate developers, EPC contractors, modular furniture manufacturers, plywood mills, and commercial infrastructure projects for recurring third-party quality control. Corporate partnerships benefit from preferential volume pricing, scheduled batch testing, dedicated account coordination, and priority reporting.",
  },
  {
    id: 9,
    category: "Services & Scope",
    q: "Can MQTL conduct customized performance or non-standard endurance testing?",
    a: "In addition to routine quality testing, we perform custom mechanical load evaluations, cyclic durability testing, structural stability assessments, and tailored quality checks based on client engineering drawings or proprietary quality standards. Our technical team can review your project's technical specifications and design an appropriate testing matrix.",
  },
  {
    id: 10,
    category: "Reports & Quotes",
    q: "How can I obtain a price quotation or technical consultation for my project?",
    a: "You can request an itemized quotation by filling out the consultation inquiry form on this page, emailing info@mqtlab.com, or calling our technical helpline at +91 99712 34474. Please specify the material, the required test parameters, and the number of sample batches for an immediate, transparent quotation.",
  },
];

// All 9 Testing Disciplines
const testingDisciplines = [
  {
    name: "Wood & Timber Testing",
    link: "/testing/wood-testing",
    image: "/testing/wood-card.png",
    icon: Trees,
    description:
      "Evaluate strength, moisture, and structural performance of wood.",
  },
  {
    name: "Plywood & Panel Testing",
    link: "/testing/plywood-testing",
    image: "/testing/plywood-card.png",
    icon: Layers,
    description:
      "Test bonding, strength, and water resistance of plywood and panels.",
  },
  {
    name: "Water Quality Testing",
    link: "/testing/water-testing",
    image: "/testing/tds-ph-water-testing.png",
    icon: Droplet,
    description:
      "Comprehensive testing for potable, construction, and process water.",
  },
  {
    name: "Furniture Testing",
    link: "/testing/furniture-testing",
    image: "/testing/furniture-testing-about-banner.png",
    icon: Armchair,
    description:
      "Assess strength, stability, and durability of furniture products.",
  },
  {
    name: "Hinges Testing",
    link: "/testing/hinges-testing",
    image: "/testing/hinges-testing.png",
    icon: Settings,
    description:
      "Performance and durability testing for various hinge types.",
  },
  {
    name: "Cement Testing",
    link: "/testing/cement-testing",
    image: "/testing/cement-testing-services.png",
    icon: Building2,
    description:
      "Evaluate physical and chemical properties of cement.",
  },
  {
    name: "Soil Testing",
    link: "/testing/soil-testing",
    image: "/testing/soil-services.png",
    icon: Mountain,
    description:
      "Analyze soil properties for safe and stable construction.",
  },
  {
    name: "Aggregates Testing",
    link: "/testing/aggregates-testing",
    image: "/testing/aggregate-testing-services.png",
    icon: Boxes,
    description:
      "Check physical and mechanical properties of coarse and fine aggregates.",
  },
  {
    name: "Concrete Paver Block Testing",
    link: "/testing/concrete-paver-block-testing",
    image: "/testing/concrete-block-testing-services.png",
    icon: Blocks,
    description:
      "Assess strength, water absorption, and durability of paver blocks.",
  },
];

// Modern Laboratory Equipment
const labEquipment = [
  {
    title: "Universal Testing Machines (UTM)",
    subtitle: "Mechanical Strength Testing",
    description:
      "Calibrated digital servo-hydraulic load frames capable of high-precision tension, compression, flexural bending, and shear evaluation.",
    icon: Scale,
    tag: "Calibrated Load Cells",
  },
  {
    title: "Environmental Conditioning Chambers",
    subtitle: "Temperature & Humidity Control",
    description:
      "Dedicated curing tanks and climate chambers maintaining constant temperature and relative humidity for cement curing and wood stabilization.",
    icon: Factory,
    tag: "Controlled Ambient",
  },
  {
    title: "Analytical Water & Chemistry Bench",
    subtitle: "Purity & Chemical Assays",
    description:
      "High-readability analytical balances (0.0001 g), benchtop digital pH meters, electrical conductivity meters, and precision drying ovens.",
    icon: Beaker,
    tag: "0.0001 g Readability",
  },
  {
    title: "Multi-Axis Cyclic Hardware Rigs",
    subtitle: "Fatigue & Durability Systems",
    description:
      "Automated pneumatic and motorized cycling actuators designed for thousands of continuous opening, closing, and load cycles on fittings.",
    icon: Cpu,
    tag: "Continuous Cycling",
  },
  {
    title: "Geotechnical Soil Mechanics Unit",
    subtitle: "Foundation & Subgrade Testing",
    description:
      "Motorized direct shear boxes, standard proctor compaction molds, CBR load frames, and liquid/plastic limit testing devices.",
    icon: Mountain,
    tag: "CBR & Direct Shear",
  },
  {
    title: "Aggregate Impact & Sieve Shakers",
    subtitle: "Granular Material Evaluation",
    description:
      "Motorized vibratory sieve shakers, Los Angeles abrasion drums, aggregate crushing cylinders, and impact drop testers.",
    icon: Flame,
    tag: "Abrasion & Impact",
  },
];

// 4-Step Testing Workflow
const processSteps = [
  {
    step: "01",
    title: "Sample Registration & Logging",
    description:
      "Test specimens are verified for seal integrity, inspected for condition, and registered into our lab tracking system with a unique identification number.",
    icon: PackageCheck,
  },
  {
    step: "02",
    title: "Conditioning & Preparation",
    description:
      "Samples are cut to standard coupon geometry, dried or cured as required, and stabilized under controlled temperature and relative humidity.",
    icon: Settings,
  },
  {
    step: "03",
    title: "Calibrated Testing Execution",
    description:
      "Multi-parameter physical, mechanical, and chemical evaluations are executed by trained laboratory analysts using calibrated instrumentation.",
    icon: Activity,
  },
  {
    step: "04",
    title: "Engineering Review & Verified Report",
    description:
      "All test metrics undergo rigorous multi-tier engineering verification, culminating in the immediate issuance of authorized, tamper-proof digital PDF reports.",
    icon: FileText,
  },
];

// Industries & Applications Served
const industriesServed = [
  {
    title: "Civil Infrastructure & EPC",
    subtitle: "Highways, Bridges & Foundations",
    description:
      "Independent verification for subgrade soil, aggregates, concrete paver blocks, and cement used in large-scale infrastructure projects.",
    icon: Building2,
  },
  {
    title: "Real Estate & Builders",
    subtitle: "Residential & Commercial Framing",
    description:
      "Quality assurance for structural concrete, construction batching water, reinforcement fittings, and building materials.",
    icon: Factory,
  },
  {
    title: "Plywood Mills & Woodworking",
    subtitle: "Commercial & Marine Panels",
    description:
      "Comprehensive bond quality testing, boiling water resistance, moisture verification, and flexural strength benchmarking for timber mills.",
    icon: Layers,
  },
  {
    title: "Ready-Mix Concrete & Precast",
    subtitle: "Batch-to-Batch Uniformity",
    description:
      "Aggregate gradation, impact values, cement strength milestones, and paver block durability testing for concrete plants.",
    icon: Blocks,
  },
  {
    title: "Modular Furniture & Hardware",
    subtitle: "Fittings, Seating & Workstations",
    description:
      "Endurance cycling for architectural hinges, static weight capacity, and fatigue testing for commercial office and home furniture.",
    icon: Sofa,
  },
  {
    title: "Water Utilities & Environmental",
    subtitle: "Potability & Industrial Water",
    description:
      "Accurate physical and chemical analysis ensuring drinking water safety, effluent assessment, and concrete mixing suitability.",
    icon: Droplet,
  },
];

// Quality Assurance Principles
const qualityPillars = [
  {
    title: "Traceable Calibration",
    description:
      "All load cells, balances, gauges, and sensors are periodically calibrated against national reference standards to guarantee absolute measurement precision.",
    icon: Target,
  },
  {
    title: "Validated Operating Procedures",
    description:
      "Strict testing SOPs aligned with recognized engineering protocols ensure every test cycle is transparent, consistent, and fully repeatable.",
    icon: Shield,
  },
  {
    title: "Dual-Tier Engineering Validation",
    description:
      "Every test outcome is reviewed and authorized by experienced materials engineers and chemists before final report dispatch.",
    icon: Award,
  },
  {
    title: "Data Confidentiality & Prompt Dispatch",
    description:
      "Secure, tamper-proof digital PDF certificates delivered with prompt dispatch, protected by strict commercial confidentiality.",
    icon: Clock,
  },
];

// Sample Submission Guidelines
const submissionGuides = [
  {
    category: "Wood & Timber Panels",
    guideline:
      "Prepare test coupons to specified test dimensions along the grain. Ensure specimens are representative and free from transport cracks or large knots.",
    icon: Trees,
  },
  {
    category: "Water & Liquid Samples",
    guideline:
      "Collect 1 to 2 liters in clean, sealed polyethylene containers filled with minimal air headspace to prevent atmospheric gas exchange, and dispatch promptly.",
    icon: Droplet,
  },
  {
    category: "Cement, Aggregates & Soil",
    guideline:
      "Seal samples in heavy-duty, double-layered airtight polythene bags to prevent moisture absorption, premature hydration, or loss of fine particles.",
    icon: Mountain,
  },
  {
    category: "Hardware & Furniture",
    guideline:
      "Submit complete, unaltered production units along with standard factory mounting screws and fasteners to ensure accurate real-world testing.",
    icon: Settings,
  },
];

// ── National Standards & Verified Calibration Framework ──
const complianceFramework = [
  {
    title: "Standardized Testing Methodologies",
    subtitle: "Benchmarked Reference Procedures",
    description:
      "All evaluations adhere to recognized test protocols for timber moisture, plywood cyclic boiling, concrete mixing water, cement compressive strength, and architectural hardware endurance.",
    icon: ShieldCheck,
    tag: "Verified Protocol",
  },
  {
    title: "Calibrated Instrumentation & Metrology",
    subtitle: "Traceable Sensors & Load Cells",
    description:
      "Digital universal testing machines (UTM), load cells, forced-convection ovens, and multi-parameter pH/TDS probes undergo scheduled calibration against national standards.",
    icon: Scale,
    tag: "Scheduled Calibration",
  },
  {
    title: "Dual-Tier Engineering Review",
    subtitle: "Multi-Stage Quality Oversight",
    description:
      "Raw test observations are scrutinized by a dedicated materials testing technician and cross-verified by the technical laboratory in-charge prior to certificate issuance.",
    icon: BadgeCheck,
    tag: "Dual Verification",
  },
  {
    title: "Tamper-Evident Digital Certificates",
    subtitle: "Encrypted QR Code Traceability",
    description:
      "Official laboratory certificates are published with encrypted digital signatures and unique sample QR codes, allowing instant verification on construction sites.",
    icon: QrCode,
    tag: "Instant Verification",
  },
];

// ── Material Sizing & Nationwide Logistics Matrix ──
const sampleLogisticsMatrix = [
  {
    category: "Wood & Structural Timber",
    quantity: "3 Test Specimens",
    dimensions: "50 mm × 50 mm × 150 mm",
    packaging: "Moisture-sealed polywrap with end-grain wax seal to prevent natural drying.",
    turnaround: "24–48 Hours",
    icon: Trees,
  },
  {
    category: "Plywood & Panel Products",
    quantity: "2 Representative Panels",
    dimensions: "300 mm × 300 mm square cuts",
    packaging: "Rigid corrugated cardboard with edge protectors to avoid transit impact delamination.",
    turnaround: "48–72 Hours (BWR Cycle)",
    icon: Layers,
  },
  {
    category: "Water Quality (Drinking & Concrete)",
    quantity: "1 to 2 Litres",
    dimensions: "Clean, sealed HDPE / glass container",
    packaging: "Filled to the brim with zero air headspace; dispatched within 24 hours of sampling.",
    turnaround: "24–48 Hours",
    icon: Droplet,
  },
  {
    category: "Cement, Mortar & Aggregates",
    quantity: "5 kg Representative Sample",
    dimensions: "Air-tight heavy-duty sample sack",
    packaging: "Moisture-barrier double-poly bag with batch identification & site tag.",
    turnaround: "3 to 28 Days (as per curing age)",
    icon: Mountain,
  },
  {
    category: "Furniture & Architectural Hardware",
    quantity: "1 Functional Production Assembly",
    dimensions: "Standard commercial production unit",
    packaging: "Original manufacturer packaging with mounting screws & installation guide.",
    turnaround: "48–96 Hours (cyclic fatigue)",
    icon: Sofa,
  },
  {
    category: "Concrete Paver Blocks & Soil",
    quantity: "6 to 8 Paver Units / 5 kg Core Soil",
    dimensions: "Full-scale pavers / sealed geotechnical core",
    packaging: "Strapped on wooden pallet or sealed soil core canisters.",
    turnaround: "24–72 Hours",
    icon: Blocks,
  },
];

const HomePage = ({ latestBlogs = [] }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    const submitted = sessionStorage.getItem("popupSubmitted");
    if (submitted === "true") {
      setHasSubmitted(true);
      return;
    }

    const showPopup = () => {
      if (!hasSubmitted) setIsModalOpen(true);
    };

    const firstTimer = setTimeout(() => {
      showPopup();

      const repeatInterval = setInterval(() => {
        if (!hasSubmitted) showPopup();
        else clearInterval(repeatInterval);
      }, 120000);

      return () => clearInterval(repeatInterval);
    }, 10000);

    return () => clearTimeout(firstTimer);
  }, [hasSubmitted]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const numericValue = value.replace(/\D/g, "");
      setFormData({ ...formData, phone: numericValue });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validateForm = () => {
    let newErrors = {};

    if (!formData.fullName || formData.fullName.length < 1) {
      newErrors.fullName = "Write Your Full Name";
    }

    if (!formData.email) {
      newErrors.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Invalid email format.";
    }

    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be exactly 10 digits";
    }

    if (!formData.message || formData.message.length < 1) {
      newErrors.message = "Please write which services are you interested.";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length !== 0) return;

    setStatus("loading");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Server Error");

      setStatus("success");
      setHasSubmitted(true);
      sessionStorage.setItem("popupSubmitted", "true");
      setIsModalOpen(false);

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        message: "",
      });

      setTimeout(() => {
        setIsModalOpen(false);
        setStatus("");
      }, 2000);
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  const heroServiceCards = [
    {
      title: "Wood\nTesting",
      href: "/testing/wood-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12L17 6L31 12L19 18L5 12Z" />
          <path d="M5 12V16L19 22L31 16V12" />
          <path d="M5 19V23L19 29L31 23V19" />
          <path d="M19 18V29" />
        </svg>
      ),
    },
    {
      title: "Plywood\nTesting",
      href: "/testing/plywood-testing",
      icon: <Layers className="w-8 h-8 text-[#0b3563]" strokeWidth={1.65} />,
    },
    {
      title: "Water\nTesting",
      href: "/testing/water-testing",
      icon: <Droplet className="w-8 h-8 text-[#0b3563]" strokeWidth={1.65} />,
    },
    {
      title: "Furniture\nTesting",
      href: "/testing/furniture-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 7H26C27.1 7 28 7.9 28 9V18H8V9C8 7.9 8.9 7 10 7Z" />
          <path d="M7 18H29V22H7V18Z" />
          <path d="M10 22V30M26 22V30M10 26H26" />
        </svg>
      ),
    },
    {
      title: "Hinges\nTesting",
      href: "/testing/hinges-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="7" width="9" height="22" rx="1" />
          <rect x="21" y="7" width="9" height="22" rx="1" />
          <rect x="15" y="9" width="6" height="18" rx="1" />
          <path d="M15 15H21M15 21H21" />
          <circle cx="10.5" cy="12" r="1" fill="currentColor" />
          <circle cx="10.5" cy="24" r="1" fill="currentColor" />
          <circle cx="25.5" cy="12" r="1" fill="currentColor" />
          <circle cx="25.5" cy="24" r="1" fill="currentColor" />
        </svg>
      ),
    },
    {
      title: "Cement\nTesting",
      href: "/testing/cement-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 9L12 6H24L26 9V28C26 29.1 25.1 30 24 30H12C10.9 30 10 29.1 10 28V9Z" />
          <path d="M10 11H26" />
          <circle cx="18" cy="20" r="4" />
          <path d="M16.5 20H19.5" />
        </svg>
      ),
    },
    {
      title: "Soil\nTesting",
      href: "/testing/soil-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 27C8 21 12.5 14 18 14C23.5 14 28 21 31 27H5Z" />
          <circle cx="15" cy="21" r="0.8" fill="currentColor" />
          <circle cx="20" cy="19" r="0.8" fill="currentColor" />
          <circle cx="18" cy="23.5" r="0.8" fill="currentColor" />
          <circle cx="23" cy="23.5" r="0.8" fill="currentColor" />
          <circle cx="12" cy="24" r="0.8" fill="currentColor" />
        </svg>
      ),
    },
    {
      title: "Aggregates\nTesting",
      href: "/testing/aggregates-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="12" r="2.6" />
          <circle cx="14" cy="17.5" r="2.6" />
          <circle cx="22" cy="17.5" r="2.6" />
          <circle cx="10" cy="23.5" r="2.6" />
          <circle cx="18" cy="23.5" r="2.6" />
          <circle cx="26" cy="23.5" r="2.6" />
        </svg>
      ),
    },
    {
      title: "Paver Block\nTesting",
      href: "/testing/concrete-paver-block-testing",
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 text-[#0b3563]" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 15L14 10L29 14L22 19L19 18L16 20L19 21L12 26L5 22L10 18.5L7 17.5V15Z" />
          <path d="M5 22V26L12 30L19 25V21" />
          <path d="M22 19V23L29 18V14" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ── 1. HERO SECTION (MODERN LABORATORY HERO) ── */}
      <section className="relative w-full min-h-[calc(100vh-76px)] sm:min-h-[calc(100vh-84px)] flex flex-col justify-start overflow-hidden bg-[#edf4fb]">
        {/* Background Laboratory Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/testing/hero-banner-image.png"
            alt="Modern Material Testing Laboratory"
            className="w-full h-full object-cover object-right"
          />
          {/* Cool Sky-Pearl Overlay matching daylight lab tone & clearing cleanly by 45% */}
          <div className="absolute inset-0 bg-[#eef5fc]/95 sm:bg-[#eef5fc]/90 lg:bg-transparent lg:bg-[linear-gradient(88deg,#e5eff9_0%,#edf4fb_18%,#f4f8fd_31%,rgba(244,248,253,0.45)_38%,transparent_45%)] pointer-events-none" />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-10 w-full px-5 sm:px-8 md:px-12 lg:pl-14 lg:pr-8 xl:pl-20 2xl:pl-24 pt-7 pb-5 sm:pt-9 sm:pb-6 lg:pt-11 lg:pb-6">
          <div className="max-w-lg lg:max-w-[520px]">
            {/* Pre-Heading Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/45 border border-[#0b3563]/40 text-[#0b3563] text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] mb-3 backdrop-blur-xs shadow-2xs animate-fade-in-up">
              <span className="w-2 h-2 rounded-full bg-[#cc1414] animate-pulse" />
              <span>PRECISION &bull; QUALITY &bull; RELIABILITY</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[44px] font-black text-[#0b3563] tracking-tight leading-[1.1] mb-3 animate-fade-in-up">
              Testing Excellence.
              <span className="block mt-1">
                <span className="text-[#cc1414]">Trusted</span> Quality.
              </span>
            </h1>

            {/* Engineered Two-Tone Accent Underline */}
            <div className="flex items-center gap-2 mt-1.5 mb-4 animate-fade-in-up animation-delay-100">
              <div className="w-16 h-1 bg-[#cc1414] rounded-full" />
              <div className="w-7 h-1 bg-[#0b3563] rounded-full" />
            </div>

            {/* Hero Description */}
            <p className="text-slate-700 text-sm sm:text-base md:text-[16px] leading-relaxed mb-5 font-medium animate-fade-in-up animation-delay-150">
              Reliable laboratory testing solutions for construction materials, wood, plywood, water, and industrial products. We help businesses ensure quality, safety, durability, and compliance with confidence.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 mb-6 animate-fade-in-up animation-delay-200">
              <Link
                href="/testing"
                className="btn-shimmer bg-[#cc1414] hover:bg-[#a80f0f] text-white font-bold text-sm sm:text-[15px] px-6 py-3 rounded-xl flex items-center gap-2.5 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/contact-us"
                className="bg-white/75 hover:bg-white text-[#0b3563] border border-[#0b3563]/45 hover:border-[#0b3563] font-bold text-sm sm:text-[15px] px-6 py-3 rounded-xl shadow-2xs transition-all duration-200"
              >
                Contact Our Experts
              </Link>
            </div>

            {/* Bottom 3 Trust Pillars */}
            <div className="flex flex-wrap items-center gap-y-4 mb-6 animate-fade-in-up animation-delay-250">
              <div className="flex items-center gap-2.5 pr-6 sm:border-r sm:border-slate-300/80">
                <ShieldCheck className="w-8 h-8 text-[#cc1414] shrink-0 stroke-[1.75]" />
                <div className="text-xs sm:text-[13px] font-bold leading-tight">
                  <span className="block text-slate-900">Reliable</span>
                  <span className="block text-[#0b3563]">Testing</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-0 sm:px-6 sm:border-r sm:border-slate-300/80">
                <Target className="w-8 h-8 text-[#cc1414] shrink-0 stroke-[1.75]" />
                <div className="text-xs sm:text-[13px] font-bold leading-tight">
                  <span className="block text-slate-900">Accurate</span>
                  <span className="block text-[#0b3563]">Results</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pl-0 sm:pl-6">
                <Award className="w-8 h-8 text-[#cc1414] shrink-0 stroke-[1.75]" />
                <div className="text-xs sm:text-[13px] font-bold leading-tight">
                  <span className="block text-slate-900">Industry</span>
                  <span className="block text-[#0b3563]">Standards</span>
                </div>
              </div>
            </div>

            {/* Compact 3x3 Testing Services Grid (aligned inside left column so right lab image stays unobstructed) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 animate-fade-in-up animation-delay-300">
              {heroServiceCards.map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group bg-white/95 hover:bg-white rounded-xl border border-slate-200/90 hover:border-[#0b3563]/40 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 px-2.5 py-2 flex items-center gap-2"
                >
                  <div className="[&>svg]:w-5 [&>svg]:h-5 shrink-0 group-hover:scale-110 transition-transform duration-200">
                    {card.icon}
                  </div>
                  <span className="text-[11px] sm:text-[11.5px] font-bold text-[#0b3563] leading-tight group-hover:text-[#cc1414] transition-colors truncate">
                    {card.title.replace("\n", " ")}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Left Decorative Brand Swoosh */}
        <div className="absolute bottom-0 left-0 w-48 sm:w-64 md:w-72 h-10 sm:h-11 pointer-events-none z-0 overflow-hidden">
          <svg viewBox="0 0 320 72" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" preserveAspectRatio="none">
            <path d="M124 41C170 49 212 60 246 72H176L124 41Z" fill="#cf1111" />
            <path d="M0 6C65 21 136 44 190 72H0V6Z" fill="#a5d8f3" />
            <path d="M0 15C58 32 108 51 148 72H0V15Z" fill="#043b6e" />
          </svg>
        </div>
      </section>

      {/* ── ABOUT US SECTION ── */}
      <section id="about" className="relative overflow-hidden py-12 sm:py-16 bg-gradient-to-b from-[#eff6fd] via-[#e8f2fc] to-[#f3f8fd] border-b border-slate-200/80 reveal-on-scroll">
        {/* Subtle Background Organic Accents */}
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-sky-200/40 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-sky-200/40 blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            {/* Section Header */}
            <div className="text-center mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50/95 border border-red-200/70 mb-3.5 shadow-2xs">
                <Beaker className="w-3.5 h-3.5 text-[#0b3563]" />
                <span className="text-[11px] font-extrabold text-[#cc1414] tracking-[0.14em] uppercase">
                  Quality Evaluation Laboratory
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-[#0b1f38] tracking-tight mb-3">
                About <span className="text-[#cc1414]">Minu Quality Testing</span> Laboratories
              </h2>

              <div className="flex items-center justify-center gap-1.5 mb-5">
                <div className="w-5 h-1 bg-slate-300 rounded-full" />
                <div className="w-10 h-1 bg-[#cc1414] rounded-full" />
                <div className="w-5 h-1 bg-slate-300 rounded-full" />
              </div>

              <p className="text-sm sm:text-base text-slate-600 max-w-4xl mx-auto leading-relaxed">
                <strong className="text-[#0b1f38] font-bold">Minu Quality Testing Laboratories Private Limited</strong> is an independent commercial testing
                laboratory in Noida, Uttar Pradesh, India, providing professional testing and evaluation services for{" "}
                <strong className="text-[#0b1f38] font-bold">wooden products, plywood, furniture, water, soil, cement, aggregates, and construction materials</strong>.
                We assist manufacturers, builders, and contractors in verifying strength, durability, moisture stability, and chemical composition according to recognized technical benchmarks.
              </p>
            </div>

            {/* 2-Column Content Grid */}
            <div className="grid md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Left Featured Mission Card (Photo + Mission Body) */}
              <div className="md:col-span-6 relative bg-white rounded-2xl border border-slate-200/80 shadow-md overflow-hidden flex flex-col reveal-from-left">
                {/* Top Lab Image */}
                <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-slate-100 shrink-0">
                  <img
                    src="/bg.jpg"
                    alt="MQTL Material Testing Facility"
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Curved White + Crimson Accent Wave Transition */}
                  <svg
                    viewBox="0 0 600 56"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute bottom-0 inset-x-0 w-full h-11 pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <path d="M0 44C140 12 360 12 600 44V56H0V44Z" fill="#cc1414" />
                    <path d="M0 50C150 18 370 18 600 46V56H0V50Z" fill="#ffffff" />
                  </svg>
                </div>

                {/* Card Body */}
                <div className="relative p-6 sm:p-7 pt-4 flex-1 flex flex-col justify-center">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#cc1414] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Target className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl sm:text-[22px] font-extrabold text-[#0b1f38] tracking-tight">
                        Our Mission &amp; Purpose
                      </h3>
                      <div className="w-12 h-1 bg-[#cc1414] rounded-full mt-1.5 mb-3" />
                      <p className="text-slate-600 leading-relaxed text-sm sm:text-[14.5px]">
                        Our mission is to deliver accurate, dependable, and practical testing solutions that empower manufacturers and project engineers to achieve compliance, product durability, and structural reliability.
                      </p>
                    </div>
                  </div>

                  {/* Subtle Bottom-Right Crimson Accent */}
                  <svg
                    viewBox="0 0 80 56"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute bottom-0 right-0 w-16 h-12 pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <path d="M80 0C62 32 34 48 0 56H80V0Z" fill="#cc1414" />
                  </svg>
                </div>
              </div>

              {/* Right Value Pillars Stack */}
              <div className="md:col-span-6 flex flex-col justify-between gap-4 reveal-from-right">
                <div className="relative overflow-hidden flex-1 flex gap-4 sm:gap-5 items-center p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-sky-300/70 transition-all duration-200">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#0b406b] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Microscope className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div className="pr-4">
                    <h4 className="text-base sm:text-[17px] font-bold text-[#0b1f38] mb-1">
                      Practical &amp; Accurate Testing
                    </h4>
                    <p className="text-slate-600 text-xs sm:text-[13.5px] leading-relaxed">
                      Methods designed for real manufacturing conditions, ensuring dependable, repeatable, and actionable results.
                    </p>
                  </div>
                  <div className="absolute bottom-0 right-0 w-10 h-10 bg-sky-100/90 rounded-tl-3xl pointer-events-none" />
                </div>

                <div className="relative overflow-hidden flex-1 flex gap-4 sm:gap-5 items-center p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-sky-300/70 transition-all duration-200">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#0b406b] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div className="pr-4">
                    <h4 className="text-base sm:text-[17px] font-bold text-[#0b1f38] mb-1">
                      Quality &amp; Standards Compliance
                    </h4>
                    <p className="text-slate-600 text-xs sm:text-[13.5px] leading-relaxed">
                      All testing procedures strictly follow recognized quality systems, standard operating protocols, and verified calibration schedules.
                    </p>
                  </div>
                  <div className="absolute bottom-0 right-0 w-10 h-10 bg-sky-100/90 rounded-tl-3xl pointer-events-none" />
                </div>

                <div className="relative overflow-hidden flex-1 flex gap-4 sm:gap-5 items-center p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-sky-300/70 transition-all duration-200">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#0b406b] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Layers className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div className="pr-4">
                    <h4 className="text-base sm:text-[17px] font-bold text-[#0b1f38] mb-1">
                      Industry-Standard Alignment
                    </h4>
                    <p className="text-slate-600 text-xs sm:text-[13.5px] leading-relaxed">
                      Supporting compliance across established national, regional, and internationally accepted testing standards.
                    </p>
                  </div>
                  <div className="absolute bottom-0 right-0 w-10 h-10 bg-sky-100/90 rounded-tl-3xl pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Bottom Subtle Scientific Divider */}
            <div className="mt-10 sm:mt-12 flex items-center justify-center gap-4 sm:gap-6">
              <div className="flex-1 max-w-xs h-px bg-slate-300/70" />
              <div className="flex items-center gap-3.5 text-[#7cb2df]">
                <Beaker className="w-5 h-5" strokeWidth={1.6} />
                <Microscope className="w-5 h-5" strokeWidth={1.6} />
                <ClipboardCheck className="w-5 h-5" strokeWidth={1.6} />
                <Shield className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <div className="flex-1 max-w-xs h-px bg-slate-300/70" />
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. ALL 9 TESTING DISCIPLINES SECTION ── */}
      <section id="services" className="relative overflow-hidden py-12 sm:py-16 bg-gradient-to-b from-[#edf4fb] via-[#e4eef8] to-[#eff6fc] border-b border-slate-200/80">
        {/* Subtle Bottom Decorative Corner Accents */}
        <svg
          viewBox="0 0 280 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute bottom-0 left-0 w-56 sm:w-72 h-10 sm:h-12 pointer-events-none"
          preserveAspectRatio="none"
        >
          <path d="M0 4C90 12 180 28 280 56H0V4Z" fill="#07315e" />
        </svg>
        <svg
          viewBox="0 0 180 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute bottom-0 right-0 w-32 sm:w-44 h-12 sm:h-14 pointer-events-none"
          preserveAspectRatio="none"
        >
          <path d="M180 0C120 14 60 36 0 64H180V0Z" fill="#cc1414" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pb-4">
          <div className="text-center mb-10 sm:mb-12 reveal-on-scroll">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50/95 border border-red-200/70 mb-3.5 shadow-2xs">
              <Layers className="w-3.5 h-3.5 text-[#0b3563]" />
              <span className="text-[11px] font-extrabold text-[#cc1414] tracking-[0.14em] uppercase">
                Laboratory Scopes
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0b1f38] tracking-tight mb-3">
              Certified Materials <span className="text-[#cc1414]">Testing Disciplines</span>
            </h2>
            <div className="flex items-center justify-center gap-1.5 mb-5">
              <div className="w-5 h-1 bg-slate-300 rounded-full" />
              <div className="w-10 h-1 bg-[#cc1414] rounded-full" />
              <div className="w-5 h-1 bg-slate-300 rounded-full" />
            </div>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl mx-auto leading-relaxed">
              Professional physical, mechanical, and chemical evaluations performed under controlled laboratory conditions for construction and industrial materials.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {testingDisciplines.map((service) => {
              const Icon = service.icon;

              return (
                <Link
                  key={service.link}
                  href={service.link}
                  className="group bg-white/95 hover:bg-white rounded-2xl border border-slate-200/85 hover:border-[#cc1414]/40 p-3 sm:p-3.5 shadow-sm hover:shadow-lg transition-all duration-300 flex items-center gap-3.5 sm:gap-4"
                >
                  {/* Left Thumbnail Image + Red Accent Bar */}
                  <div className="shrink-0 flex flex-col">
                    <div className="relative w-24 h-20 sm:w-28 sm:h-24 rounded-xl overflow-hidden bg-slate-100">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <span className="mt-1.5 block h-[2.5px] w-12 bg-[#cc1414] rounded-full group-hover:w-20 transition-all duration-300" />
                  </div>

                  {/* Middle Text Content */}
                  <div className="flex-1 min-w-0 py-0.5">
                    <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-100/80 text-[#cc1414] flex items-center justify-center mb-1.5 group-hover:bg-[#cc1414] group-hover:text-white transition-colors duration-200">
                      <Icon className="w-4 h-4" strokeWidth={1.9} />
                    </div>

                    <h3 className="text-sm sm:text-[15px] font-bold text-[#0b1f38] leading-snug mb-1 group-hover:text-[#cc1414] transition-colors truncate">
                      {service.name}
                    </h3>

                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                      {service.description}
                    </p>
                  </div>

                  {/* Right Arrow Circle */}
                  <div className="shrink-0 w-7 h-7 rounded-full bg-slate-100 group-hover:bg-[#0b3563] text-slate-600 group-hover:text-white flex items-center justify-center transition-all duration-200">
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. LABORATORY INFRASTRUCTURE & EQUIPMENT SECTION ── */}
      <section className="py-8 sm:py-12 bg-gradient-to-br from-[#06182b] via-[#09223e] to-[#0b2b4d] text-white border-y border-white/10 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 mb-3 shadow-2xs backdrop-blur-md">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-[11px] font-bold text-sky-300 tracking-wider uppercase">
                Laboratory Capabilities
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              Modern Laboratory Testing Infrastructure
            </h2>
            <div className="w-20 h-1 bg-red-500 mx-auto mb-4 rounded-full" />
            <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto">
              Equipped with calibrated servo-controlled load frames, environmental conditioning chambers, and high-readability analytical instruments.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {labEquipment.map((eq, idx) => {
              const EqIcon = eq.icon;
              return (
                <div
                  key={idx}
                  className="card-interactive bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-cyan-400/40 hover:bg-white/10 hover:shadow-xl transition-all duration-300 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/20 text-cyan-300 flex items-center justify-center shadow-xs">
                      <EqIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider uppercase text-cyan-300 bg-cyan-950/70 border border-cyan-800/80 px-2.5 py-0.5 rounded-full">
                      {eq.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1">
                    {eq.title}
                  </h3>
                  <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wide mb-2.5">
                    {eq.subtitle}
                  </p>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                    {eq.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 6. 4-STEP TESTING WORKFLOW SECTION ── */}
      <section className="py-8 sm:py-12 bg-gradient-to-b from-[#f3f7fb] via-[#eaf1f7] to-[#e2ebf4] border-b border-slate-300/80 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 mb-3 shadow-2xs">
              <ClipboardCheck className="w-3.5 h-3.5 text-red-600" />
              <span className="text-[11px] font-bold text-red-700 tracking-wider uppercase">
                Standard Operating Procedure
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Our 4-Step Testing &amp; Reporting Lifecycle
            </h2>
            <div className="w-20 h-1 bg-red-500 mx-auto mb-4 rounded-full" />
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto">
              A transparent, milestone-driven testing process engineered to deliver verified accuracy with dependable reporting.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {processSteps.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={idx}
                  className="card-interactive group bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm hover:shadow-xl hover:border-red-400 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black text-red-500 tracking-tight">
                        {step.step}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                        <StepIcon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-bold text-gray-900 text-base mb-2 group-hover:text-red-600 transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 text-xs sm:text-[13px] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 7. INDUSTRIES & APPLICATIONS SECTION ── */}
      <section className="py-8 sm:py-12 bg-gradient-to-b from-[#edf4f9] via-[#e5eef6] to-[#edf4f9] border-b border-slate-300/80 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 mb-3 shadow-2xs">
              <Building2 className="w-3.5 h-3.5 text-red-600" />
              <span className="text-[11px] font-bold text-red-700 tracking-wider uppercase">
                Cross-Sector Solutions
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Industries &amp; Engineering Projects We Support
            </h2>
            <div className="w-20 h-1 bg-red-500 mx-auto mb-4 rounded-full" />
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto">
              Delivering independent material verification for civil infrastructure, commercial construction, industrial manufacturing, and architectural fittings.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {industriesServed.map((ind, idx) => {
              const IndIcon = ind.icon;
              return (
                <div
                  key={idx}
                  className="card-interactive group bg-white border border-slate-200/90 rounded-2xl p-6 hover:border-red-400 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 mb-4 group-hover:scale-110 group-hover:bg-red-600 group-hover:text-white transition-all">
                    <IndIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-1 group-hover:text-red-600 transition-colors">
                    {ind.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                    {ind.subtitle}
                  </p>
                  <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                    {ind.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 8. QUALITY PRINCIPLES SECTION ── */}
      <section className="py-8 sm:py-12 bg-gradient-to-br from-[#07182b] via-[#0d2a4a] to-[#091f36] text-white border-y border-white/10 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 mb-3 shadow-2xs backdrop-blur-md">
              <Award className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-[11px] font-bold text-sky-300 tracking-wider uppercase">
                Quality Assurance
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              Why Engineers &amp; Builders Choose MQTL
            </h2>
            <div className="w-20 h-1 bg-red-500 mx-auto mb-4 rounded-full" />
            <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto">
              Our testing operations adhere strictly to rigorous quality control, periodic calibration, and dual-tier technical review.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {qualityPillars.map((q, idx) => {
              const QIcon = q.icon;
              return (
                <div
                  key={idx}
                  className="bg-white/5 border border-white/15 rounded-2xl p-6 backdrop-blur-md hover:bg-white/10 hover:border-red-400/40 transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
                    <QIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">
                    {q.title}
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-[13px] leading-relaxed">
                    {q.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 8B. STANDARDS, CALIBRATION & QUALITY VERIFICATION FRAMEWORK ── */}
      <section className="py-8 sm:py-12 bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#ffffff] border-b border-slate-300/80 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 mb-3 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-red-600" />
              <span className="text-[11px] font-bold text-red-700 tracking-wider uppercase">
                Quality Verification &amp; Traceability
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">
              National Standards &amp; Verified Calibration Framework
            </h2>
            <div className="w-20 h-1 bg-red-500 mx-auto mb-4 rounded-full" />
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto">
              Every analytical evaluation at MQTL is executed using calibrated servo-controlled load frames, standardized test protocols, and verifiable chain-of-custody documentation.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-6 sm:mb-8">
            {complianceFramework.map((item, idx) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-red-400 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                        <ItemIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold tracking-wider uppercase text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                      {item.subtitle}
                    </p>
                    <p className="text-gray-600 text-xs sm:text-[13px] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quality Assurance Highlight Bar */}
          <div className="max-w-6xl mx-auto bg-gradient-to-r from-[#06182c] via-[#09223e] to-[#0c2b4c] text-white rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
            <div className="space-y-1">
              <div className="flex items-center justify-center lg:justify-start gap-2 text-red-400 text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Certified Laboratory Operations</span>
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-white">
                100% Third-Party Impartiality &amp; Uncompromised Quality Reports
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                MQTL operates as an independent material testing facility with zero manufacturing affiliation, ensuring authentic results recognized across project inspections and regulatory audits.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("home-enquiry-form")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="btn-shimmer px-5 py-3 rounded-xl bg-[#fe1f24] hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-500/25 transition cursor-pointer"
              >
                Request Quality Consultation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 9. SAMPLE SIZING & NATIONWIDE LOGISTICS MATRIX ── */}
      <section className="py-8 sm:py-12 bg-gradient-to-b from-[#eaf2f8] via-[#e2edf6] to-[#edf4f9] border-b border-slate-300/80 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 mb-3 shadow-2xs">
              <Truck className="w-3.5 h-3.5 text-red-600" />
              <span className="text-[11px] font-bold text-red-700 tracking-wider uppercase">
                Dispatch Protocol
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Sample Sizing, Preparation &amp; Logistics Matrix
            </h2>
            <div className="w-20 h-1 bg-red-500 mx-auto mb-4 rounded-full" />
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto">
              Follow these recommended sample dimensions and protective packaging criteria to ensure test specimens arrive in prime condition for evaluation.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {sampleLogisticsMatrix.map((item, idx) => {
              const MatrixIcon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-red-400 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                        <MatrixIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                        {item.turnaround}
                      </span>
                    </div>

                    <h3 className="font-bold text-gray-900 text-base mb-1">
                      {item.category}
                    </h3>

                    <div className="space-y-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700 block">Required Quantity:</span>
                        <span className="text-slate-600">{item.quantity}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700 block">Specimen Dimensions:</span>
                        <span className="text-slate-600">{item.dimensions}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700 block">Packaging Protocol:</span>
                        <span className="text-slate-600 leading-relaxed">{item.packaging}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 10. CTA BANNER + CONSULTATION FORM SECTION ── */}
      <section className="py-12 sm:py-14 bg-gradient-to-r from-[#07182b] via-[#0b2440] to-[#0f3c5f]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* Left Side Content */}
            <div className="text-white pt-2 pb-6 reveal-from-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 mb-4 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                <span className="text-xs font-bold text-white tracking-wider uppercase">
                  Technical Assistance
                </span>
              </div>

              <h2 className="text-3xl md:text-4xl font-extrabold leading-tight mb-5">
                Ready to Ensure Quality, Durability &amp; Compliance?
              </h2>

              <p className="text-base sm:text-lg text-slate-200 mb-8 leading-relaxed">
                Partner with Minu Quality Testing Laboratories for dependable material testing, calibrated equipment, and verified test certificates. We help you verify standards, strengthen customer confidence, and prevent costly structural defects.
              </p>

              <div className="space-y-3.5 mb-8">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-sm sm:text-base text-slate-200">
                    Transparent, itemized pricing for single samples and recurring batches
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-sm sm:text-base text-slate-200">
                    Standard verified testing reports with prompt digital dispatch
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-sm sm:text-base text-slate-200">
                    Direct access to qualified civil and materials testing engineers
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <a
                  href="tel:+919971234474"
                  className="inline-flex items-center gap-2 text-white font-semibold text-sm hover:text-red-400 transition"
                >
                  <PhoneCall className="w-4 h-4 text-red-400" />
                  Helpline: +91 99712 34474
                </a>
                <span className="text-white/30">•</span>
                <span className="text-xs sm:text-sm text-slate-300">
                  Noida, Sector 155
                </span>
              </div>
            </div>

            {/* Right Side Form */}
            <div
              id="home-enquiry-form"
              className="bg-white p-7 sm:p-9 rounded-2xl shadow-2xl scroll-mt-24 reveal-from-right"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Submit Testing Requirement
              </h2>
              <p className="text-gray-600 text-sm mb-6">
                Fill out the form and our technical team will contact you promptly.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Full Name / Organization"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition"
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Email Address"
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="10-Digit Mobile No."
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition"
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <textarea
                    name="message"
                    rows={3}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Describe your material testing requirements, sample counts, or target parameters..."
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 transition resize-none"
                  />
                  {errors.message && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className={`btn-shimmer w-full py-3.5 text-white text-sm font-bold cursor-pointer rounded-xl transition flex items-center justify-center gap-2 shadow-md
                ${status === "loading"
                      ? "bg-red-400 cursor-not-allowed"
                      : "bg-red-600 hover:bg-red-700 hover:shadow-lg active:scale-[0.99]"
                    }`}
                >
                  {status === "loading" && (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  {status === "loading"
                    ? "Submitting Requirement..."
                    : "Submit Testing Enquiry →"}
                </button>

                {status === "success" && (
                  <div className="mt-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs sm:text-sm text-center font-medium">
                    ✅ Your enquiry was submitted successfully. Our laboratory team will connect with you shortly.
                  </div>
                )}

                {status === "error" && (
                  <div className="mt-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs sm:text-sm text-center font-medium">
                    ❌ Something went wrong while submitting. Please call us directly at +91 99712 34474.
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ── 10B. LATEST TECHNICAL TESTING ARTICLES & KNOWLEDGE HUB ── */}
      {latestBlogs.length > 0 && (
        <section className="py-8 sm:py-12 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2f8] to-[#f0f6fb] border-b border-slate-300/80 reveal-on-scroll">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 mb-3 shadow-2xs">
                  <BookOpen className="w-3.5 h-3.5 text-red-600" />
                  <span className="text-[11px] font-bold text-red-700 tracking-wider uppercase">
                    Technical Knowledge Hub
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                  Latest Testing Insights &amp; Engineering Guides
                </h2>
                <div className="w-20 h-1 bg-red-500 mt-3 mb-2 rounded-full" />
                <p className="text-sm sm:text-base text-gray-600 max-w-2xl">
                  Authored by the MQTL Technical Directorate: Practical guidance on material durability, laboratory test standards, and compliance criteria.
                </p>
              </div>

              <Link
                href="/blog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs uppercase tracking-wider shadow-2xs hover:border-red-400 transition shrink-0"
              >
                <span>Explore All Articles</span>
                <ArrowUpRight className="w-4 h-4 text-red-600" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto mb-6">
              {latestBlogs.map((art, idx) => (
                <article
                  key={art.id || idx}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-red-400 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200/60 px-2.5 py-0.5 rounded-full">
                        {art.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {art.readTime}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-red-600 transition-colors mb-2.5 line-clamp-2">
                      <Link href={`/blog/${art.slug}`}>{art.title}</Link>
                    </h3>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                      {art.excerpt}
                    </p>
                  </div>

                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Testing Protocol</span>
                    <Link
                      href={`/blog/${art.slug}`}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-bold transition group-hover:translate-x-0.5 duration-200"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 11. FREQUENTLY ASKED QUESTIONS (FAQ) SECTION ── */}
      <section
        className="py-8 sm:py-12 bg-gradient-to-b from-[#f0f5fa] via-[#e6f0f7] to-[#dceaf3] border-t border-slate-300"
        id="faqs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8 reveal-on-scroll">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 mb-3 shadow-2xs">
              <HelpCircle className="w-3.5 h-3.5 text-red-600" />
              <span className="text-[11px] font-bold text-red-700 tracking-wider uppercase">
                Frequently Asked Questions
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#05526e] tracking-tight">
              Got Questions? We Have Answers.
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-500 leading-relaxed">
              Find technical answers about material testing standards, sample submission, and verified laboratory reports at MQTL.
            </p>
          </div>

          <div className="space-y-3.5 max-w-5xl mx-auto reveal-on-scroll">
            {homeFaqs.map((faq) => (
              <details
                key={faq.id}
                className="group bg-white border border-slate-300/80 rounded-xl overflow-hidden transition-all duration-200 shadow-2xs hover:shadow-sm open:border-[#05526e]/60 open:shadow-sm"
              >
                <summary className="flex items-center justify-between p-4 sm:p-5 cursor-pointer list-none font-semibold text-slate-800 text-sm sm:text-[15px] select-none hover:text-[#05526e] transition-colors">
                  <span className="flex items-start sm:items-center gap-3 pr-2">
                    <span className="w-6 h-6 rounded-md bg-red-50 text-red-600 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 group-open:bg-[#05526e] group-open:text-white transition-colors">
                      Q{faq.id}
                    </span>
                    <span className="leading-snug">{faq.q}</span>
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400 group-open:text-[#05526e] transition-transform duration-300 group-open:rotate-180 shrink-0 ml-3" />
                </summary>

                <div className="px-5 sm:px-6 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 bg-slate-50/50">
                  <div className="flex items-center gap-2 mb-2 pt-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-[#05526e] bg-sky-100/70 px-2 py-0.5 rounded border border-sky-200/60">
                      {faq.category}
                    </span>
                  </div>
                  <div className="whitespace-pre-line text-slate-600">
                    {faq.a}
                  </div>
                </div>
              </details>
            ))}
          </div>

          {/* Bottom Card */}
          <div className="reveal-scale mt-8 sm:mt-10 max-w-5xl mx-auto bg-gradient-to-br from-[#05526e] via-[#0a455c] to-[#0f3c5f] rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                Have a testing requirement not listed here?
              </h3>
              <p className="text-xs sm:text-sm text-white/80 max-w-xl">
                Our testing engineers are ready to assist you with customized test matrices, bulk testing quotations, or sampling guidance.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
              <a
                href="tel:+919971234474"
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:scale-102"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                +91 99712 34474
              </a>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("home-enquiry-form")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="btn-shimmer w-full sm:w-auto px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:scale-102 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                Submit Enquiry
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
