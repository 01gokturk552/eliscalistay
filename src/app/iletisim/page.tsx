import type { Metadata } from "next";
import IletisimPage from "@/components/iletisim-page";

export const metadata: Metadata = {
  title: "İletişim | ELİS ÇALIŞTAY",
  description: "ELİS ÇALIŞTAY ile iletişime geç.",
};

export default function Page() {
  return <IletisimPage />;
}
