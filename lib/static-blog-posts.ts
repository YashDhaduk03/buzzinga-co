import type { BlogPost } from "@/constants/blog-content";
import posts from "@/data/blog-posts.json";

function getDateTime(value: string) {
  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
}

function normalizePost(post: BlogPost): BlogPost {
  const title = post.title.trim();
  const excerpt = post.excerpt.trim();

  return {
    ...post,
    id: post.id.trim(),
    title,
    excerpt,
    description: (post.description ?? excerpt).trim(),
    category: post.category.trim(),
    date: post.date.trim(),
    readTime: post.readTime.trim(),
    image: post.image.trim(),
    imageAlt: post.imageAlt.trim() || title,
    published: Boolean(post.published),
  };
}

function sortPosts(items: BlogPost[]) {
  return [...items].sort((firstPost, secondPost) => {
    const dateDifference = getDateTime(secondPost.date) - getDateTime(firstPost.date);

    return dateDifference === 0 ? firstPost.title.localeCompare(secondPost.title) : dateDifference;
  });
}

export function getBlogPosts() {
  return sortPosts((posts as BlogPost[]).map(normalizePost));
}

export function getPublishedBlogPosts() {
  return getBlogPosts().filter((post) => post.published);
}
