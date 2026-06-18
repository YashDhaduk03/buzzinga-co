const DEFAULT_IMAGE_BASE_URL = "https://nlrbv82h-3000.inc1.devtunnels.ms";

function getImageBaseUrl() {
    const env = import.meta.env || {};
    return (
        env.VITE_IMAGE_BASE_URL ||
        env.REACT_APP_IMAGE_PATH ||
        DEFAULT_IMAGE_BASE_URL
    ).replace(/\/+$/, "");
}

export const generatedImageURL = (url) => {
    const value = String(url || "").trim();

    if (!value) return "";

    if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:") || value.startsWith("blob:")) {
        return value;
    }

    if (value.startsWith("/uploads/")) {
        return value;
    }

    if (value.startsWith("/")) {
        return `${getImageBaseUrl()}${value}`;
    }

    return "";
};
