import type { Metadata } from "next";
import EkipPage from "@/components/ekip-page";

export const metadata: Metadata = {
  title: "Ekibimiz | ELİS ÇALIŞTAY Zirvesi",
  description: "ELİS ÇALIŞTAY’i hayata geçiren ekibimizle tanış.",
};

export default function Page() {
  return <EkipPage />;
}
