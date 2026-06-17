import axios from "axios";

const env = import.meta.env || {};

const baseURL = 'https://nlrbv82h-5001.inc1.devtunnels.ms/api/';

const axiosConfig = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosConfig;
