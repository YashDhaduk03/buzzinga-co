import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BlogPageSections from "@/components/sections/BlogPageSections";

export default function Blog() {
  return (
    <>
      <Header />
      <main>
        <BlogPageSections />
      </main>
      <Footer />
    </>
  );
}
