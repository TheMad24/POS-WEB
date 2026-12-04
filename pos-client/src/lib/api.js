import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,          // sends the httpOnly cookies
});

let onSessionLost = () => {};
export const setSessionLostHandler = (fn) => { onSessionLost = fn; };

let refreshing = null;              // shared, so parallel 401s trigger one refresh

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    

    const isAuthCall = ["/auth/login", "/auth/refresh"].some((p) => original.url.includes(p));

    const canRetry =
      error.response?.status === 401 &&
      !original._retried &&
      !isAuthCall;
    if (canRetry) {
      original._retried = true;
      try {
        refreshing ??= api.post("/auth/refresh").finally(() => { refreshing = null; });
        await refreshing;
        return api(original);
      } catch {
        onSessionLost();
      }
    }
    return Promise.reject(error);
  }
);