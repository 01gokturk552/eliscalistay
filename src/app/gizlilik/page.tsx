import type { Metadata } from "next";
import LegalContentPage from "@/components/legal-content-page";
export const metadata: Metadata = { title: "Gizlilik Politikası | ELİS Çalıştayı" };
export const dynamic = "force-dynamic";
export default function Page() { return <LegalContentPage slug="privacy"/>; }
