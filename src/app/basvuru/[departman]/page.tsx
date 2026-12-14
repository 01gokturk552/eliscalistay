import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasvuruDepartmentPage } from "@/components/basvuru-page";
import {
  applicationDepartments,
  isApplicationDepartment,
} from "@/lib/content-types";

export async function generateMetadata({
  params,
}: PageProps<"/basvuru/[departman]">): Promise<Metadata> {
  const { departman } = await params;
  if (!isApplicationDepartment(departman)) {
    return { title: "Başvurular | ELİS ÇALIŞTAY Zirvesi" };
  }
  const department = applicationDepartments[departman];
  return {
    title: `${department.name} Başvurusu | ELİS ÇALIŞTAY Zirvesi`,
    description: department.description,
  };
}

export default async function Page({
  params,
}: PageProps<"/basvuru/[departman]">) {
  const { departman } = await params;
  if (!isApplicationDepartment(departman)) {
    notFound();
  }
  return <BasvuruDepartmentPage department={departman} />;
}
