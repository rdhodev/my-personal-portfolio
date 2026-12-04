import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { extractFirstImage } from "@/utils/html";
import { pickTranslations } from "@/utils/i18n/localize";
import BlogClient, { type TrendingPost } from "./BlogClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Catatan dan artikel seputar web development, produktivitas, best practice coding, dan eksplorasi UI/UX.",
  alternates: { canonical: "https://haloridho.my.id/blog" },
};

export default async function BlogPage() {
  const supabase = createPublicClient();

  const [allRes, trendingRes] = await Promise.all([
    supabase
      .from("posts")
      .select("id, title, excerpt, content, date, category, gradient, readTime:read_time, slug, translations")
      .order("created_at", { ascending: false }),
    supabase
      .from("posts")
      .select("id, title, category, views, slug, translations")
      .order("views", { ascending: false })
      .limit(3),
  ]);

  if (allRes.error) throw new Error(`Failed to load posts: ${allRes.error.message}`);
  if (trendingRes.error) throw new Error(`Failed to load trending posts: ${trendingRes.error.message}`);

  // Send only the cover URL to the browser, not every post's full HTML body.
  const posts = (allRes.data ?? []).map(({ content, translations, ...post }) => ({
    ...post,
    cover: extractFirstImage(content),
    translations: pickTranslations(translations, ["title", "excerpt"]),
  }));
  const trendingPosts = (trendingRes.data ?? []).map((post) => ({
    ...post,
    translations: pickTranslations(post.translations, ["title"]),
  }));

  return <BlogClient posts={posts} trendingPosts={trendingPosts as TrendingPost[]} />;
}
