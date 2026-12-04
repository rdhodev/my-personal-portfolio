import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { createPublicClient } from "@/utils/supabase/public";
import { extractFirstImage, stripHtml } from "@/utils/html";
import BlogPostClient from "./BlogPostClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

/** Prerender all known posts at build time; new slugs are rendered on first visit. */
export async function generateStaticParams() {
  const { data } = await createPublicClient().from("posts").select("slug");
  return (data ?? []).map(({ slug }) => ({ slug }));
}

/** Shared by generateMetadata and the page, so the post is fetched once per render. */
const getPost = cache(async (slug: string) => {
  const { data, error } = await createPublicClient()
    .from("posts")
    .select("title, excerpt, content, date, category, gradient, readTime:read_time, views, slug, translations")
    .eq("slug", slug)
    .maybeSingle();
  // A query failure must not be cached as a 404; throwing keeps the last good page.
  if (error) throw new Error(`Failed to load post "${slug}": ${error.message}`);
  return data;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Artikel Tidak Ditemukan",
      description: "Artikel yang Anda cari tidak tersedia.",
    };
  }

  const coverImage = extractFirstImage(post.content);
  const plainExcerpt = post.excerpt || stripHtml(post.content).slice(0, 160);
  const pageUrl = `https://haloridho.my.id/blog/${slug}`;

  return {
    title: post.title,
    description: plainExcerpt,
    openGraph: {
      type: "article",
      locale: "id_ID",
      url: pageUrl,
      title: post.title,
      description: plainExcerpt,
      siteName: "Ridho Hidayat Portfolio",
      ...(coverImage
        ? {
            images: [
              {
                url: coverImage,
                width: 1200,
                height: 630,
                alt: post.title,
              },
            ],
          }
        : {
            images: [
              {
                url: "/og-image.png",
                width: 1280,
                height: 720,
                alt: post.title,
              },
            ],
          }),
    },
    twitter: {
      card: coverImage ? "summary_large_image" : "summary",
      title: post.title,
      description: plainExcerpt,
      images: coverImage ? [coverImage] : ["/og-image.png"],
      creator: "@rdhohdyat",
    },
    alternates: {
      canonical: pageUrl,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return <BlogPostClient post={post} />;
}
