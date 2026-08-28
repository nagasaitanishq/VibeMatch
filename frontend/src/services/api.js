import axios from "axios";

const api = axios.create({
  baseURL: "https://vibematch-s9eq.onrender.com",
});

export default api;