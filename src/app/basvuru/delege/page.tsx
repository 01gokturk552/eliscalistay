import type { Metadata } from "next";
import { BasvuruDelegePage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Delege Başvurusu | ELİS ÇALIŞTAY Zirvesi",
  description: "ELİS ÇALIŞTAY Zirvesi delegatesi başvurusu.",
};

export default function Page() {
  return <BasvuruDelegePage />;
}
