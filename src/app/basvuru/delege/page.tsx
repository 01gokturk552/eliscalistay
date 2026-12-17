import type { Metadata } from "next";
import { BasvuruDelegePage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Delege Başvurusu | ELİS ÇALIŞTAY",
  description: "ELİS ÇALIŞTAY delege başvurusu.",
};

export default function Page() {
  return <BasvuruDelegePage />;
}
