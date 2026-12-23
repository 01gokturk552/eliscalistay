import type { Metadata } from "next";
import EkipPage from "@/components/ekip-page";

export const metadata: Metadata = {
  title: "Ekibimiz | ELİS ULUSAL FORUM",
  description: "ELİS ULUSAL FORUM'u hayata geçiren ekibimizle tanış.",
};

export default function Page() {
  return <EkipPage />;
}
