import axios from "axios";
import { ENV } from "../utils/env";

const axiosApi = axios.create({
  baseURL: ENV.API_BASE_URL,
  withCredentials: true,
});

export default axiosApi;
