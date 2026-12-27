import type { Metadata } from "next";
import SponsorlarPage from "@/components/sponsorlar-page";

export const metadata: Metadata = {
  title: "Sponsorlarımız | ELİS Ulusal Forum",
  description: "ELİS Ulusal Forum sponsorları, destekçileri ve iş birliği bilgileri.",
};

export default function Page() {
  return <SponsorlarPage />;
}
