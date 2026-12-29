import type { Metadata } from "next";
import { BasvuruEkipPage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Ekip Başvurusu | ELİS ÇALIŞTAY",
  description: "ELİS ÇALIŞTAY ekibine departman bazlı başvur.",
};

export default function Page() {
  return <BasvuruEkipPage />;
}
