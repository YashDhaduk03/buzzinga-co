import { useCallback, useEffect, useMemo, useState } from "react";
import BlogBox from "@/components/sections/BlogBox";
import { BLOG_FILTERS, type BlogPost } from "@/constants/blog-content";
import { cn } from "@/lib/utils";
import { getAllBlogs } from "@/services/blogService";
import { formateDate } from "@/utils/formateDate";

export default function BlogPageSections() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [allBlogData, setBlogData] = useState<BlogPost[]>([]);

  const getAllBlogsData = useCallback(async () => {
    const response = await getAllBlogs();

    if (!response?.success) {
      setBlogData([]);
      return;
    }
    const data = response?.data?.posts?.map((post: BlogPost & { published_date: string }) => ({
      ...post,
      date: formateDate(post.published_date),
    }));
    setBlogData(data);
  }, []);

  useEffect(() => {
    getAllBlogsData();
  }, [getAllBlogsData]);

  const filters = useMemo(
    () =>
      Array.from(
        new Set([
          ...BLOG_FILTERS,
          ...allBlogData.flatMap((post) =>
            post.category
              .split(",")
              .map((category) => category.trim())
              .filter(Boolean)
          ),
        ])
      ),
    [allBlogData]
  );

  const visiblePosts = useMemo(
    () =>
      allBlogData.filter((post) => {
        const categories = post.category
          .split(",")
          .map((category) => category.trim())
          .filter(Boolean);

        return post && (activeFilter === "All" || categories.includes(activeFilter));
      }),
    [activeFilter, allBlogData]
  );

  return (
    <section className="flex w-full flex-col items-center bg-white px-4 pt-[128px] pb-16 min-[810px]:px-0 min-[810px]:pt-[162px] min-[810px]:pb-[100px]">
      <div className="flex w-full max-w-[700px] flex-col items-center gap-5">
        <div className="flex w-full max-w-[600px] flex-col items-center gap-5 text-center">
          <h1 className="m-0 w-full text-[28px] font-semibold leading-[33.6px] text-[#262D30] min-[810px]:text-[56px] min-[810px]:leading-[61.6px]">
            Blog
          </h1>
          <p className="m-0 w-full text-[16px] font-normal leading-6 text-[#262D30] min-[810px]:text-[20px] min-[810px]:leading-8">
            Ideas, perspectives, and notes from our journey.
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-[68px] min-[810px]:gap-[72px]">
          <div className="flex w-full flex-wrap items-center justify-center gap-2 min-[810px]:flex-nowrap">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  "h-[35px] rounded-[40px] border border-transparent px-[22px] text-[18px] font-normal leading-[27px] transition-colors",
                  activeFilter === filter ? "bg-[#262D30] text-white" : "bg-[#F2F4F7] text-[#262D30]"
                )}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="flex w-full flex-col gap-5">
            {visiblePosts?.length === 0 ? (
              <p className="m-0 text-center text-[16px] font-normal leading-[25.6px] text-[#242424b3] py-16">
                {activeFilter === "All" ? "No blogs are available." : `No blogs are available in ${activeFilter}.`}
              </p>
            ) : (
              visiblePosts?.map((post) => <BlogBox key={post.id} post={post} />)
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
