import type { Metadata } from "next";
import LegalContentPage from "@/components/legal-content-page";
export const metadata: Metadata = { title: "Veli İzni | ELİS Çalıştayı" };
export const dynamic = "force-dynamic";
export default function Page() { return <LegalContentPage slug="guardian-consent"/>; }
