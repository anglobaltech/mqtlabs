import Hero from "../../components/Hero";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

export const dynamic = "force-dynamic";

function getMs(val) {
  if (!val) return 0;
  if (typeof val?.toDate === "function") return val.toDate().getTime();
  if (typeof val?.seconds === "number") return val.seconds * 1000;
  if (typeof val === "string" && val.trim()) {
    const raw = val.trim();
    const d = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
    return Number.isNaN(d.getTime()) ? 0 : d.getTime();
  }
  return 0;
}

async function getLatestHomeBlogs() {
  try {
    const q = query(collection(db, "blogs"), where("status", "==", "published"));
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title || "",
        slug: data.slug || d.id,
        category: data.serviceCategory || "Material Testing",
        readTime: data.readTime || "4 min read",
        excerpt: data.excerpt || "",
        _sortTime: getMs(data.publishedAt) || getMs(data.createdAt),
      };
    });
    list.sort((a, b) => b._sortTime - a._sortTime);
    return list.slice(0, 3).map(({ _sortTime, ...rest }) => rest);
  } catch {
    return [];
  }
}

export const metadata = {
  title: {
    absolute:
      "Minu Quality Testing Laboratories | Material Testing Lab in Noida & Delhi NCR",
  },
  description:
    "Independent material testing laboratory at Plot No. 79, Sector 155, Noida offering certified testing for wood, plywood, drinking & construction water, furniture, hinges, cement, soil, aggregates, and concrete paver blocks.",
  alternates: {
    canonical: "https://mqtlab.com",
  },
  openGraph: {
    title:
      "Minu Quality Testing Laboratories | Material Testing Lab in Noida & Delhi NCR",
    description:
      "Reliable material testing laboratory at Plot No. 79, Sector 155, Noida. Physical, mechanical, and chemical testing across Delhi NCR and India.",
    url: "https://mqtlab.com",
    siteName: "MQT Lab",
    images: [
      {
        url: "/hero-lab.jpg",
        width: 1200,
        height: 630,
        alt: "Minu Quality Testing Laboratories Facility Noida",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Minu Quality Testing Laboratories | Material Testing Lab Noida",
    description:
      "Comprehensive testing services for wood, plywood, water, cement, soil, aggregates, furniture & hardware.",
    images: ["/hero-lab.jpg"],
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": "https://mqtlab.com/#laboratory",
      name: "Minu Quality Testing Laboratories Private Limited",
      url: "https://mqtlab.com",
      telephone: "+91-9971234474",
      email: "info@mqtlab.com",
      image: "https://mqtlab.com/hero-lab.jpg",
      priceRange: "₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Plot No. 79, Sector 155",
        addressLocality: "Noida",
        addressRegion: "Uttar Pradesh",
        postalCode: "201310",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 28.4312,
        longitude: 77.4984,
      },
      hasMap: "https://maps.google.com/?q=Plot+No+79+Sector+155+Noida+Uttar+Pradesh+201310",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "09:30",
          closes: "18:30",
        },
      ],
      areaServed: [
        { "@type": "City", name: "Noida" },
        { "@type": "City", name: "Greater Noida" },
        { "@type": "City", name: "Delhi NCR" },
        { "@type": "Country", name: "India" },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://mqtlab.com/#faqs",
      mainEntity: [
        {
          "@type": "Question",
          name: "What materials and industrial products does MQTL test?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Minu Quality Testing Laboratories (MQTL) provides comprehensive physical, mechanical, and chemical testing services across key manufacturing and construction sectors: Wood & Timber, Plywood & Panel Boards, Water Quality, Furniture & Architectural Hardware, and Civil Construction Materials including Cement, Concrete Paver Blocks, Aggregates, and Geotechnical Soil.",
          },
        },
        {
          "@type": "Question",
          name: "Where is MQTL located and how can clients submit their samples?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our testing facility is conveniently located at Plot No. 79, Sector 155, Noida, Gautam Buddha Nagar, Uttar Pradesh – 201310. Clients can submit samples directly at our laboratory or send them via reliable courier and cargo services.",
          },
        },
        {
          "@type": "Question",
          name: "How are laboratory test reports verified and delivered?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Every laboratory test report undergoes multi-tier technical verification before release. Verified digital certificates with complete sample traceability are issued promptly upon completion of testing procedures.",
          },
        },
        {
          "@type": "Question",
          name: "Are testing procedures aligned with national and industrial quality standards?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Testing at MQTL follows standard testing methods referencing established national and industrial specifications for drinking water, concrete mixing water, plywood, timber, cement, and aggregates. Every verified laboratory test report clearly cites the applicable test method, observed parameters, and standard reference values.",
          },
        },
        {
          "@type": "Question",
          name: "What are the recommended guidelines for sample collection and packaging?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Water samples should be collected in clean, sealed 1-2 liter containers with minimal air headspace; timber and plywood prepared to standard coupon dimensions; cement and aggregates packed in airtight heavy-duty bags; and hardware/furniture submitted as complete unaltered production assemblies.",
          },
        },
        {
          "@type": "Question",
          name: "How does drinking water testing differ from concrete mixing water testing?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Drinking water testing focuses on human safety and potability with an acceptable pH of 6.5 to 8.5 alongside limits for TDS, hardness, and contaminants. Concrete mixing water focuses on cement hydration and durability with a minimum pH requirement of 6.0 and limits on sulfates, chlorides, and organic impurities to preserve concrete durability.",
          },
        },
        {
          "@type": "Question",
          name: "How are verified test reports delivered, and can they be authenticated?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Verified test reports are generated upon laboratory verification and promptly shared as secure digital PDFs via email. Stamped and signed hard copies from our laboratory are also available upon request for quality assurance and project records.",
          },
        },
        {
          "@type": "Question",
          name: "Does MQTL offer corporate agreements or bulk testing contracts for contractors?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. MQTL regularly partners with real estate developers, EPC contractors, modular furniture manufacturers, and plywood mills for recurring quality control with volume-based pricing and priority reporting.",
          },
        },
        {
          "@type": "Question",
          name: "Can MQTL conduct customized performance or non-standard endurance testing?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "In addition to standard quality testing, we perform custom mechanical load evaluations, cyclic durability testing, and tailored quality checks based on client engineering drawings and project requirements.",
          },
        },
        {
          "@type": "Question",
          name: "How can I obtain a price quotation or technical consultation for my project?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You can request a quotation by filling out the consultation inquiry form on this page, emailing info@mqtlab.com, or calling our technical helpline at +91 99712 34474.",
          },
        },
      ],
    },
  ],
};

export default async function Home() {
  const latestBlogs = await getLatestHomeBlogs();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Hero latestBlogs={latestBlogs} />
    </>
  );
}
