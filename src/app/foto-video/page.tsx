import type { Metadata } from "next";
import LegalContentPage from "@/components/legal-content-page";
export const metadata: Metadata = { title: "Fotoğraf ve Video Bilgilendirmesi | ELİS Ulusal Forum" };
export const dynamic = "force-dynamic";
export default function Page() { return <LegalContentPage slug="photo-video"/>; }
