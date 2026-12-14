import type { Metadata } from "next";
import IletisimPage from "@/components/iletisim-page";

export const metadata: Metadata = {
  title: "İletişim | ELİS ÇALIŞTAY Zirvesi",
  description: "ELİS ÇALIŞTAY Zirvesi ile iletişime geç.",
};

export default function Page() {
  return <IletisimPage />;
}
