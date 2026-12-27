import type { Metadata } from "next";
import { BasvuruDelegePage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Delege Başvurusu | ELİS ULUSAL FORUM",
  description: "ELİS ULUSAL FORUM delege başvurusu.",
};

export default function Page() {
  return <BasvuruDelegePage />;
}
