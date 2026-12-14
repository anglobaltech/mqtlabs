import "./globals.css";
import LayoutChrome from "../../components/LayoutChrome";
import ScrollObserver from "../../components/ScrollObserver";

export const metadata = {
  metadataBase: new URL("https://mqtlab.com"),
  applicationName: "MQT Lab",
  appleWebApp: {
    title: "MQT Lab",
    statusBarStyle: "default",
  },
  title: {
    default:
      "Minu Quality Testing Laboratories | Material Testing Lab in Noida & Delhi NCR",
    template: "%s | Minu Quality Testing Laboratories",
  },
  description:
    "Minu Quality Testing Laboratories Private Limited (Plot 79, Sector 155, Noida) provides certified testing services for wood, plywood, water, furniture, cement, soil, aggregates, hinges, and paver blocks across Delhi NCR and India.",
  keywords: [
    "Material Testing Laboratory Noida",
    "Construction Materials Testing Delhi NCR",
    "Water Testing Laboratory Noida",
    "Wood and Timber Testing Lab",
    "Plywood Testing Laboratory Greater Noida",
    "Soil and Geotechnical Testing Lab",
    "Cement Testing Laboratory Uttar Pradesh",
    "Aggregates Testing Lab",
    "Concrete Paver Block Testing",
    "Furniture Durability Testing",
    "Architectural Hinges Testing",
    "Minu Quality Testing Laboratories Private Limited",
    "MQTL Noida Sector 155",
  ],
  authors: [{ name: "Minu Quality Testing Laboratories Private Limited" }],
  creator: "Minu Quality Testing Laboratories Private Limited",
  publisher: "Minu Quality Testing Laboratories Private Limited",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/mqtl-logo.png",
    apple: "/mqtl-logo.png",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title:
      "Minu Quality Testing Laboratories Private Limited | Material Testing Experts",
    description:
      "Reliable material testing laboratory located at Plot No. 79, Sector 155, Noida. Testing for wood, plywood, water, furniture, cement, soil, and aggregates.",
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
      "Minu Quality Testing Laboratories Private Limited | Noida & Delhi NCR",
    description:
      "Professional testing services for construction, timber, water, and industrial materials at Plot 79, Sector 155, Noida.",
    images: ["/hero-lab.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "IN-UP",
    "geo.placename": "Noida",
    "geo.position": "28.4312;77.4984",
    ICBM: "28.4312, 77.4984",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://mqtlab.com/#organization",
      name: "Minu Quality Testing Laboratories Private Limited",
      alternateName: ["MQT Lab", "MQTL", "MQT Laboratory"],
      url: "https://mqtlab.com",
      logo: {
        "@type": "ImageObject",
        url: "https://mqtlab.com/mqtl-logo.png",
        width: 512,
        height: 512,
      },
      email: "info@mqtlab.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Plot No. 79, Sector 155",
        addressLocality: "Noida",
        addressRegion: "Uttar Pradesh",
        postalCode: "201310",
        addressCountry: "IN",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-9971234474",
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://mqtlab.com/#website",
      url: "https://mqtlab.com",
      name: "MQT Lab",
      alternateName: [
        "MQTL",
        "MQT Laboratory",
        "Minu Quality Testing Laboratories",
      ],
      publisher: {
        "@id": "https://mqtlab.com/#organization",
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="antialiased">
        <ScrollObserver />
        <LayoutChrome>{children}</LayoutChrome>
      </body>
    </html>
  );
}
