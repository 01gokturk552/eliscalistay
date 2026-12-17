import type { Metadata } from "next";
import { BasvuruIndexPage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Başvurular | ELİS ÇALIŞTAY",
  description: "ELİS ÇALIŞTAY ekibine departman bazlı başvur.",
};

export default function Page() {
  return <BasvuruIndexPage />;
}
