import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import ProjectsClient, { type Project } from "./ProjectsClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Kumpulan proyek yang pernah dibangun Ridho Hidayat, dari side project pribadi sampai produk untuk klien.",
  alternates: { canonical: "https://haloridho.my.id/projects" },
};

export default async function ProjectsPage() {
  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .eq("status", "PUBLISHED")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Failed to load projects: ${error.message}`);

  return <ProjectsClient projects={(data ?? []) as Project[]} />;
}
