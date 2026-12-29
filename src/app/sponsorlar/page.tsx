import type { Metadata } from "next";
import SponsorlarPage from "@/components/sponsorlar-page";

export const metadata: Metadata = {
  title: "Sponsorlarımız | ELİS Çalıştay",
  description: "ELİS Çalıştay sponsorları, destekçileri ve iş birliği bilgileri.",
};

export default function Page() {
  return <SponsorlarPage />;
}
