import axios from "axios";

const baseURL = env.REACT_APP_API_ENDPOINT;

const axiosConfig = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosConfig;
