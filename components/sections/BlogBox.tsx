import Image from "@/components/compat/Image";
import Link from "@/components/compat/Link";
import type { BlogPost } from "@/constants/blog-content";
import { generatedImageURL } from "@/utils/generatedImageURL";

interface BlogBoxProps {
    post: BlogPost;
}

const BlogBox = ({ post }: BlogBoxProps) => {
    return (
        <article>
            <Link
                href={`/blog/${encodeURIComponent(post.id)}`}
                className="flex w-full flex-col gap-5 text-[#262D30] min-[810px]:h-[195px] min-[810px]:flex-row min-[810px]:items-start min-[810px]:gap-[30px]"
                aria-label={post.title}
            >
                <Image
                    src={generatedImageURL(post.image)}
                    alt={post.imageAlt}
                    width={289}
                    height={195}
                    className="h-[195px] w-full rounded-[10px] object-cover min-[810px]:w-[289px]"
                    unoptimized
                />
                <div className="flex min-h-[195px] flex-1 flex-col gap-[10px]">
                    <div>
                        <h2 className="m-0 text-[24px] font-semibold leading-[31.2px] text-[#262D30] min-[810px]:text-[32px] min-[810px]:leading-[41.6px]">
                            {post.title}
                        </h2>
                        <p className="mt-2 mb-0 overflow-hidden text-[16px] font-normal leading-[25.6px] text-[#262D30] [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]">
                            {post.excerpt}
                        </p>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-2 text-[16px] font-normal leading-[25.6px] text-[#242424b3] min-[810px]:mt-0">
                        {post.category
                            .split(",")
                            .map((category) => category.trim())
                            .filter(Boolean)
                            .map((category) => (
                                <span key={category} className="rounded-[40px] bg-[#F2F4F7] px-4 py-0.5">
                                    {category}
                                </span>
                            ))}
                        <div
                            className="flex flex-wrap items-center gap-2 text-[#888]"
                            style={{ fontFeatureSettings: "'zero' 1, 'cv11' 1, 'ss01' 1" }}
                        >
                            <span>{post.date}</span>
                            {/* <span>/</span> */}
                            {/* <span>{post.readTime} min read</span> */}
                        </div>
                    </div>
                </div>
            </Link>
        </article>
    );
}

export default BlogBox
