import { useEffect, useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Image from "@/components/compat/Image";
import Link from "@/components/compat/Link";
import type { BlogPost } from "@/constants/blog-content";
import { getAllBlogs, getBlogDetails } from "@/services/blogService";
import { formateDate } from "@/utils/formateDate";
import { generatedImageURL } from "@/utils/generatedImageURL";

interface BlogPostPageProps {
  id: string;
}

type BlogContentBlock = {
  id: string;
  type: string;
  value: string;
  caption?: string;
  imageAlt?: string;
};

type BlogDetailsPost = BlogPost & {
  contentBlocks: BlogContentBlock[];
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDescriptionHtml(value: string) {
  const description = value.trim();

  if (!description) {
    return "";
  }

  if (/<[a-z][\s\S]*>/i.test(description)) {
    return description;
  }

  return description
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`)
    .join("");
}

function formatContentBlocksHtml(blocks: BlogContentBlock[]) {
  return blocks
    .map((block) => {
      const value = block.value?.trim();

      if (!value) {
        return "";
      }

      if (block.type === "image") {
        const src = generatedImageURL(value);
        const alt = escapeHtml(block.imageAlt?.trim() || block.caption?.trim() || "Blog image");
        const caption = block.caption?.trim() ? `<figcaption>${escapeHtml(block.caption.trim())}</figcaption>` : "";

        return `<figure><img src="${escapeHtml(src)}" alt="${alt}" />${caption}</figure>`;
      }

      if (block.type === "heading") {
        return `<h2>${escapeHtml(value)}</h2>`;
      }

      return `<p>${escapeHtml(value).replace(/\n/g, "<br />")}</p>`;
    })
    .join("");
}

function firstTrimmedString(...values: unknown[]) {
  for (const value of values) {
    const text = String(value ?? "").trim();

    if (text) {
      return text;
    }
  }

  return "";
}

function normalizeBlogDetails(post: any): BlogDetailsPost {
  const title = String(post?.title ?? "").trim();
  const excerpt = String(post?.excerpt ?? "").trim();
  const imageAlt = String(post?.image_alt ?? post?.imageAlt ?? "").trim() || title;

  return {
    id: String(post?.id ?? "").trim(),
    title,
    excerpt,
    description: firstTrimmedString(post?.content_html, post?.description),
    category: String(post?.category ?? "").trim(),
    date: post?.published_date ? formateDate(post.published_date) : String(post?.date ?? "").trim(),
    readTime: String(post?.read_time ?? post?.readTime ?? "0"),
    image: String(post?.image ?? "").trim(),
    imageAlt,
    published: Boolean(post?.published ?? true),
    contentBlocks: Array.isArray(post?.content_blocks) ? post.content_blocks : [],
  };
}

function normalizeBlogSummary(post: any): BlogPost {
  const title = String(post?.title ?? "").trim();
  const imageAlt = String(post?.image_alt ?? post?.imageAlt ?? "").trim() || title;

  return {
    id: String(post?.id ?? "").trim(),
    title,
    excerpt: String(post?.excerpt ?? "").trim(),
    description: String(post?.description ?? "").trim(),
    category: String(post?.category ?? "").trim(),
    date: post?.published_date ? formateDate(post.published_date) : String(post?.date ?? "").trim(),
    readTime: String(post?.read_time ?? post?.readTime ?? "0"),
    image: String(post?.image ?? "").trim(),
    imageAlt,
    published: Boolean(post?.published ?? true),
  };
}

export default function BlogPostPage({ id }: BlogPostPageProps) {
  const [post, setPost] = useState<BlogDetailsPost | null>(null);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadBlogDetails() {
      setIsLoading(true);

      try {
        const response = await getBlogDetails(id);
        const detailsPost = response?.data?.data?.post;

        if (!cancelled) {
          setPost(response?.success && detailsPost ? normalizeBlogDetails(detailsPost) : null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadBlogDetails();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function loadBlogList() {
      const response = await getAllBlogs();
      const posts = response?.success && Array.isArray(response?.data?.posts) ? response.data.posts : [];

      if (!cancelled) {
        setAllPosts(posts.map(normalizeBlogSummary).filter((item: BlogPost) => item.id && item.title));
      }
    }

    loadBlogList();

    return () => {
      cancelled = true;
    };
  }, []);

  const descriptionHtml = useMemo(() => {
    if (!post) {
      return "";
    }

    return formatDescriptionHtml(post.description || "") || formatContentBlocksHtml(post.contentBlocks);
  }, [post]);

  const nextPost = useMemo(() => {
    if (!post || allPosts.length < 2) {
      return null;
    }

    const currentIndex = allPosts.findIndex((item) => item.id === post.id);

    if (currentIndex === -1) {
      return null;
    }

    return allPosts[(currentIndex + 1) % allPosts.length] ?? null;
  }, [allPosts, post]);

  const heroImage = post?.image ? generatedImageURL(post.image) : "";

  return (
    <>
      <Header />
      <main>
        <article className="flex w-full flex-col items-center bg-white px-4 pt-[120px] pb-16 min-[810px]:pt-[120px] min-[1280px]:px-10 min-[1280px]:pt-[162px] min-[1280px]:pb-[100px]">
          {isLoading ? (
            <div
              className="flex min-h-[320px] w-full max-w-[1200px] items-center justify-center"
              role="status"
              aria-live="polite"
              aria-label="Loading blog post"
            >
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#D9D9D9] border-t-[#262D30]" />
              <span className="sr-only">Loading blog post</span>
            </div>
          ) : !post ? (
            <div className="flex min-h-[320px] w-full max-w-[1200px] items-center justify-center text-center text-[16px] font-normal leading-6 text-[#262D30]">
              Blog post not found.
            </div>
          ) : (
            <div className="flex w-full max-w-[1200px] flex-col items-center">
              <div
                className="flex items-center justify-center gap-4 text-center text-[16px] font-normal leading-[25.6px] text-[#888]"
                style={{ fontFeatureSettings: "'zero' 1, 'cv11' 1, 'ss01' 1" }}
              >
                <span>{post.date}</span>
                <span>/</span>
                <div className="flex items-center gap-[6px]">
                  <span>{post.readTime}</span>
                  <span>min read</span>
                </div>
              </div>

              <h1 className="mt-4 mb-0 w-full text-center text-[28px] font-semibold leading-[33.6px] text-[#262D30] min-[1280px]:mt-4 min-[1280px]:text-[56px] min-[1280px]:leading-[61.6px]">
                {post.title}
              </h1>

              <p className="mt-4 mb-0 w-full max-w-[700px] text-left text-[16px] font-normal leading-6 text-[rgba(36,36,36,0.7)] min-[810px]:text-center min-[1280px]:text-[20px] min-[1280px]:leading-8">
                {post.excerpt}
              </p>

              {heroImage ? (
                <Image
                  src={heroImage}
                  alt={post.imageAlt}
                  width={1200}
                  height={677}
                  className="mt-6 h-[677px] w-full object-cover min-[1280px]:mt-16 min-[1280px]:rounded-[32px]"
                  unoptimized
                  priority
                />
              ) : null}

              <div
                className="ql-editor ql-editor-output blog-rich-text mt-16 w-full max-w-[600px] text-[16px] font-normal leading-6 text-[#262D30] min-[1280px]:text-[20px] min-[1280px]:leading-8 [&_a]:text-[#262D30] [&_a]:underline [&_code]:rounded-[4px] [&_code]:bg-[#F2F4F7] [&_code]:px-1 [&_figure]:my-8 [&_figcaption]:mt-2 [&_figcaption]:text-[14px] [&_figcaption]:leading-5 [&_figcaption]:text-[#888] [&_h2]:mt-8 [&_h2]:mb-0 [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:leading-[26px] [&_h2:first-child]:mt-0 min-[1280px]:[&_h2]:text-[40px] min-[1280px]:[&_h2]:leading-[48px] [&_h3]:mt-8 [&_h3]:mb-0 [&_h3]:text-[20px] [&_h3]:font-semibold [&_h3]:leading-[26px] [&_h3:first-child]:mt-0 min-[1280px]:[&_h3]:text-[40px] min-[1280px]:[&_h3]:leading-[48px] [&_img]:h-auto [&_img]:w-full [&_img]:rounded-[16px] [&_li]:ml-5 [&_p]:mt-4 [&_p]:mb-0 [&_ul]:my-4 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />

              {nextPost ? (
                <>
                  <div className="mt-16 h-px w-full max-w-[600px] bg-[#EBEBEB]" />
                  <Link
                    href={`/blog/${encodeURIComponent(nextPost.id)}`}
                    className="mt-16 flex w-full max-w-[600px] items-start justify-start gap-2 rounded-[16px] bg-[#F2F4F7] p-6 text-[#262D30]"
                    aria-label={`Next Read: ${nextPost.title}`}
                  >
                    <div className="flex flex-1 flex-col gap-[10px]">
                      <p className="m-0 text-[16px] font-normal leading-6 text-[rgba(36,36,36,0.7)] min-[1280px]:text-[20px] min-[1280px]:leading-8">
                        Next Read
                      </p>
                      <p className="m-0 text-[24px] font-semibold leading-[33.6px] text-[#262D30]">
                        {nextPost.title}
                      </p>
                    </div>
                    <span className="text-[16px] font-normal leading-6 text-[rgba(36,36,36,0.7)] min-[1280px]:text-[20px] min-[1280px]:leading-8">
                      -&gt;
                    </span>
                  </Link>
                </>
              ) : null}
            </div>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
