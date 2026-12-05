"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import ConsultationBanner from "./ConsultationBanner";
import Footer from "./Footer";
import GlobalPopup from "./globalPopUp";
import FloatingContact from "./FloatingContact";

export default function LayoutChrome({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main>
        {children}
        <GlobalPopup />
      </main>
      <ConsultationBanner />
      <Footer />
      <FloatingContact />
    </>
  );
}
