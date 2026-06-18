
function getImageBaseUrl() {
    const env = import.meta.env || {};
    return (
        env.REACT_APP_IMAGE_PATH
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
