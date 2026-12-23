import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Anfrage an Brandschutz Ried in Lampertheim: Brandschutzhelfer-Ausbildung, Brandschutzordnung, Begehung oder externer Brandschutzbeauftragter. Antwort innerhalb von 2 Werktagen.",
  alternates: { canonical: "/kontakt/" },
};

export default function ContactPage() {
  return <ContactSection as="h1" />;
}
