import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BlogPageSections from "@/components/sections/BlogPageSections";
import { getBlogPosts } from "@/lib/static-blog-posts";

export default function Blog() {
  const posts = getBlogPosts();

  return (
    <>
      <Header />
      <main>
        <BlogPageSections posts={posts} />
      </main>
      <Footer />
    </>
  );
}
