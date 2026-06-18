import { useCallback, useEffect, useMemo, useState } from "react";
import BlogBox from "@/components/sections/BlogBox";
import { BLOG_FILTERS, type BlogPost } from "@/constants/blog-content";
import { cn } from "@/lib/utils";
import { getAllBlogs } from "@/services/blogService";
import { formateDate } from "@/utils/formateDate";

const POSTS_PER_PAGE = 6;
const ALL_FILTER = "All";

type BlogPagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

function getPostCategories(post: Pick<BlogPost, "category">) {
  return String(post.category ?? "")
    .split(",")
    .map((category) => category.trim())
    .filter(Boolean);
}

export default function BlogPageSections() {
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [allBlogData, setBlogData] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<BlogPagination>({
    total: 0,
    page: 1,
    limit: POSTS_PER_PAGE,
    totalPages: 1,
  });

  const getAllBlogsData = useCallback(
    async (page: number, search: string, category: string, shouldApply: () => boolean = () => true) => {
      setIsLoading(true);
      try {
        const response = await getAllBlogs(page, search, category);

        if (!shouldApply()) {
          return;
        }

        if (!response?.success) {
          setBlogData([]);
          setPagination((previousPagination) => ({
            ...previousPagination,
            page,
            total: 0,
            totalPages: 1,
          }));
          return;
        }
        const data = response?.data?.posts?.map((post: BlogPost & { published_date: string }) => ({
          ...post,
          category: String(post.category ?? "").trim(),
          date: formateDate(post.published_date),
        }));
        setBlogData(data ?? []);

        if (response?.data?.pagination) {
          setPagination(response.data.pagination);
        } else {
          setPagination({
            total: data?.length ?? 0,
            page,
            limit: POSTS_PER_PAGE,
            totalPages: 1,
          });
        }
      } finally {
        if (shouldApply()) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;

    getAllBlogsData(
      currentPage,
      debouncedSearchQuery,
      activeFilter === ALL_FILTER ? "" : activeFilter,
      () => !cancelled
    );

    return () => {
      cancelled = true;
    };
  }, [activeFilter, currentPage, debouncedSearchQuery, getAllBlogsData]);

  const filters = useMemo(
    () =>
      Array.from(
        new Set([
          ...BLOG_FILTERS,
          ...allBlogData.flatMap(getPostCategories),
        ])
      ),
    [allBlogData]
  );

  const filteredPosts = useMemo(
    () =>
      allBlogData.filter((post) => {
        const categories = getPostCategories(post);
        const matchesFilter = activeFilter === ALL_FILTER || categories.includes(activeFilter);

        return post && matchesFilter;
      }),
    [activeFilter, allBlogData]
  );

  const totalPages = Math.max(1, pagination.totalPages);
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const visiblePosts = filteredPosts;

  const emptyMessage = useMemo(() => {
    if (searchQuery.trim()) {
      return `No blogs match "${searchQuery.trim()}".`;
    }

    return activeFilter === ALL_FILTER ? "No blogs are available." : `No blogs are available in ${activeFilter}.`;
  }, [activeFilter, searchQuery]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
  };

  const updateActiveFilter = (filter: string) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const updateSearchQuery = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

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
          <div className="flex w-full flex-col items-center gap-4">
            <label htmlFor="blog-search" className="sr-only">
              Search blogs
            </label>
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => updateSearchQuery(event.target.value)}
              placeholder="Search blogs"
              className="!h-12 w-full max-w-[520px] !rounded-[40px] border border-[#D9D9D9] bg-white !px-5 !py-0 text-[16px] !font-normal !leading-6 text-[#262D30] outline-none transition-colors placeholder:text-[#888] focus:border-[#262D30]"
            />
            <div className="flex w-full flex-wrap items-center justify-center gap-2 min-[810px]:flex-nowrap">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => updateActiveFilter(filter)}
                  className={cn(
                    "h-[35px] rounded-[40px] border border-transparent px-[22px] text-[18px] font-normal leading-[27px] transition-colors",
                    activeFilter === filter ? "bg-[#262D30] text-white" : "bg-[#F2F4F7] text-[#262D30]"
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col gap-5">
            {isLoading ? (
              <div
                className="flex min-h-[320px] w-full items-center justify-center"
                role="status"
                aria-live="polite"
                aria-label="Loading blogs"
              >
                <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#D9D9D9] border-t-[#262D30]" />
                <span className="sr-only">Loading blogs</span>
              </div>
            ) : filteredPosts.length === 0 ? (
              <p className="m-0 text-center text-[16px] font-normal leading-[25.6px] text-[#242424b3] py-16">
                {emptyMessage}
              </p>
            ) : (
              visiblePosts?.map((post) => <BlogBox key={post.id} post={post} />)
            )}
          </div>

          {!isLoading && filteredPosts.length > 0 && pagination.totalPages > 1 ? (
            <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Blog pagination">
              <button
                type="button"
                onClick={() => goToPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
                className="h-[35px] rounded-[40px] border border-[#D9D9D9] px-4 text-[16px] font-normal leading-6 text-[#262D30] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  aria-current={safeCurrentPage === page ? "page" : undefined}
                  className={cn(
                    "h-[35px] min-w-[35px] rounded-full border px-3 text-[16px] font-normal leading-6 transition-colors",
                    safeCurrentPage === page
                      ? "border-[#262D30] bg-[#262D30] text-white"
                      : "border-[#D9D9D9] bg-white text-[#262D30]"
                  )}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                onClick={() => goToPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage === totalPages}
                className="h-[35px] rounded-[40px] border border-[#D9D9D9] px-4 text-[16px] font-normal leading-6 text-[#262D30] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
