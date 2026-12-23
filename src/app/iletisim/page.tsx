import type { Metadata } from "next";
import IletisimPage from "@/components/iletisim-page";

export const metadata: Metadata = {
  title: "İletişim | ELİS ULUSAL FORUM",
  description: "ELİS ULUSAL FORUM ile iletişime geç.",
};

export default function Page() {
  return <IletisimPage />;
}
