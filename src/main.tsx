import "quill/dist/quill.snow.css";
import "@/styles/globals.css";
import "@/styles/animations.css";
import { StrictMode, useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import Home from "@/pages";
import AboutPage from "@/pages/about";
import ApproachPage from "@/pages/ai-native-approach";
import CapabilitiesPage from "@/pages/ai-native-capabilities";
import Blog from "@/pages/blog";
import BlogPostPage from "@/pages/blog/[id]";
import ContactBuzzinga from "@/pages/contact-buzzinga";
import Project911Switch from "@/pages/project-911swtich";
import ProjectEchoHealthcare from "@/pages/project-echohealthcare";
import ProjectJabfab from "@/pages/project-jabfab";
import ProjectPredictr from "@/pages/project-predictr";
import Projects from "@/pages/projects";
import { getPublishedBlogPosts } from "@/lib/static-blog-posts";

const routes: Record<string, () => ReactElement> = {
  "/": () => <Home />,
  "/about": () => <AboutPage />,
  "/ai-native-approach": () => <ApproachPage />,
  "/ai-native-capabilities": () => <CapabilitiesPage />,
  "/blog": () => <Blog />,
  "/contact-buzzinga": () => <ContactBuzzinga />,
  "/project-911swtich": () => <Project911Switch />,
  "/project-echohealthcare": () => <ProjectEchoHealthcare />,
  "/project-jabfab": () => <ProjectJabfab />,
  "/project-predictr": () => <ProjectPredictr />,
  "/projects": () => <Projects />,
};

function normalizePath(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }

  return pathname || "/";
}

function NotFound() {
  return <Home />;
}

function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  const routeKey = useMemo(() => path, [path]);

  useEffect(() => {
    const handleRouteChange = () => {
      setPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, left: 0 });
    };

    window.addEventListener("popstate", handleRouteChange);
    window.addEventListener("buzzinga:navigate", handleRouteChange);

    return () => {
      window.removeEventListener("popstate", handleRouteChange);
      window.removeEventListener("buzzinga:navigate", handleRouteChange);
    };
  }, []);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    import("@/lib/animations").then(({ initAnimations }) => {
      if (cancelled) return;
      cleanup = initAnimations();
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [routeKey]);

  if (path.startsWith("/blog/")) {
    const posts = getPublishedBlogPosts();
    const id = decodeURIComponent(path.replace(/^\/blog\//, ""));
    const index = posts.findIndex((post) => post.id === id);

    if (index >= 0) {
      const nextPost = posts.length > 1 ? posts[(index + 1) % posts.length] : null;
      return <BlogPostPage post={posts[index]} nextPost={nextPost} />;
    }
  }

  const RouteComponent = routes[path] ?? NotFound;

  return <RouteComponent />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
