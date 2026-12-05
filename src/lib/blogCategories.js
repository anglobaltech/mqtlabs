export const TESTING_SERVICES_CATEGORIES = [
  {
    id: "wood-testing",
    name: "Wood & Timber Testing",
    serviceUrl: "/testing/wood-testing",
    color: "from-amber-500 to-amber-700",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
    description: "Moisture content, density, compressive strength, bending endurance, and timber species evaluation.",
  },
  {
    id: "plywood-testing",
    name: "Plywood & Panel Board Testing",
    serviceUrl: "/testing/plywood-testing",
    color: "from-orange-500 to-orange-700",
    badgeBg: "bg-orange-50 text-orange-800 border-orange-200",
    description: "Boiling water resistance (BWR), glue shear adhesion, flexural modulus, and panel durability.",
  },
  {
    id: "water-testing",
    name: "Water Quality Testing",
    serviceUrl: "/testing/water-testing",
    color: "from-sky-500 to-sky-700",
    badgeBg: "bg-sky-50 text-sky-800 border-sky-200",
    description: "Potable drinking water verification, concrete mixing water suitability, pH, TDS, alkalinity, and hardness assays.",
  },
  {
    id: "furniture-testing",
    name: "Furniture & Seating Testing",
    serviceUrl: "/testing/furniture-testing",
    color: "from-indigo-500 to-indigo-700",
    badgeBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
    description: "Static weight load capacity, cyclic endurance fatigue, drop impact, and ergonomics stability tests.",
  },
  {
    id: "cement-testing",
    name: "Cement & Mortar Testing",
    serviceUrl: "/testing/cement-testing",
    color: "from-slate-600 to-slate-800",
    badgeBg: "bg-slate-100 text-slate-800 border-slate-300",
    description: "Compressive strength cubes, setting time (initial & final), soundness, fineness, and chemical consistency.",
  },
  {
    id: "soil-testing",
    name: "Geotechnical Soil Testing",
    serviceUrl: "/testing/soil-testing",
    color: "from-emerald-600 to-emerald-800",
    badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
    description: "Safe bearing capacity (SBC), moisture density relations, Atterberg limits, sieve grain size, and direct shear.",
  },
  {
    id: "hinges-testing",
    name: "Architectural Hinges & Hardware",
    serviceUrl: "/testing/hinges-testing",
    color: "from-cyan-600 to-cyan-800",
    badgeBg: "bg-cyan-50 text-cyan-800 border-cyan-200",
    description: "Cyclic durability wear, static friction torque, pull-out resistance, and salt spray corrosion endurance.",
  },
  {
    id: "aggregates-testing",
    name: "Aggregates & Granular Testing",
    serviceUrl: "/testing/aggregates-testing",
    color: "from-stone-600 to-stone-800",
    badgeBg: "bg-stone-100 text-stone-800 border-stone-300",
    description: "Aggregate crushing value (ACV), impact value (AIV), flakiness & elongation indices, and water absorption.",
  },
  {
    id: "concrete-paver-block-testing",
    name: "Concrete Paver Block Testing",
    serviceUrl: "/testing/concrete-paver-block-testing",
    color: "from-rose-600 to-rose-800",
    badgeBg: "bg-rose-50 text-rose-800 border-rose-200",
    description: "Compressive crushing strength, flexural tensile breaking load, water absorption rate, and abrasion endurance.",
  },
  {
    id: "general-testing",
    name: "General Material Testing & Quality Compliance",
    serviceUrl: "/testing",
    color: "from-red-600 to-red-800",
    badgeBg: "bg-red-50 text-[#fe1f24] border-red-200",
    description: "Laboratory standards, calibration, sample dispatch protocols, and quality assurance insights.",
  },
];

export function getCategoryById(id) {
  return (
    TESTING_SERVICES_CATEGORIES.find((cat) => cat.id === id) ||
    TESTING_SERVICES_CATEGORIES[TESTING_SERVICES_CATEGORIES.length - 1]
  );
}

export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w-]+/g, "") // Remove all non-word chars
    .replace(/--+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start of text
    .replace(/-+$/, ""); // Trim - from end of text
}
