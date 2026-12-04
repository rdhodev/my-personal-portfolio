import { createPublicClient } from "@/utils/supabase/public";
import HomeClient, {
  type Certificate,
  type Experience,
  type Profile,
  type Project,
  type Service,
  type Skill,
} from "./HomeClient";

// Static page, regenerated in the background at most once a minute (ISR).
export const revalidate = 60;

export default async function Home() {
  const supabase = createPublicClient();

  const [profileRes, skillsRes, expRes, certsRes, servicesRes, projectsRes] = await Promise.all([
    supabase.from("profile").select("*").limit(1).maybeSingle(),
    supabase.from("skills").select("*").order("created_at", { ascending: true }),
    supabase.from("experience").select("*").order("created_at", { ascending: false }),
    supabase.from("certificates").select("*").order("created_at", { ascending: false }),
    supabase.from("services").select("*").order("created_at", { ascending: true }),
    supabase
      .from("projects")
      .select("*")
      .eq("status", "PUBLISHED")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  // Throwing keeps the last good cached page instead of caching an empty one.
  const failed = [profileRes, skillsRes, expRes, certsRes, servicesRes, projectsRes].find((r) => r.error);
  if (failed?.error) throw new Error(`Failed to load home data: ${failed.error.message}`);

  return (
    <HomeClient
      profile={profileRes.data as Profile | null}
      skills={(skillsRes.data ?? []) as Skill[]}
      experiences={(expRes.data ?? []) as Experience[]}
      certificates={(certsRes.data ?? []) as Certificate[]}
      services={(servicesRes.data ?? []) as Service[]}
      projects={(projectsRes.data ?? []) as Project[]}
    />
  );
}
