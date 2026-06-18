import axios from "./axiosConfig";

export const getAllBlogs = async (page = 1, search = '', category = '') => {
    try {
        const trimmedSearch = String(search ?? '').trim();
        const trimmedCategory = String(category ?? '').trim();
        const response = await axios.get("blogs/public/get-blog-list", {
            params: {
                page,
                ...(trimmedSearch ? { search: trimmedSearch } : {}),
                ...(trimmedCategory ? { category: trimmedCategory } : {}),
            },
        });

        if (response?.status === 200) {
            return {
                data: response?.data?.data,
                success: true,
            };
        }

        return { success: false };
    } catch (error) {
        return { success: false };
    }
};

export const getBlogDetails = async (id) => {
    try {
        const response = await axios.get(`blogs/public/get-blog-one?id=${id}`);

        if (response?.status === 200) {
            return {
                data: response?.data,
                success: true,
            };
        }

        return { success: false };
    } catch (error) {
        return { success: false };
    }
};
