import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
} from "axios";

type Config = AxiosRequestConfig & { retry?: boolean };

const apiConfigAuthorized: AxiosInstance = axios.create({ baseURL: "/api" });

const tokenStorage = {
  getAccessToken: () => localStorage.getItem("accessToken"),
  setAccessToken: (t: string) => localStorage.setItem("accessToken", t),
  getRefreshToken: () => localStorage.getItem("refreshToken"),
  setRefreshToken: (t: string) => localStorage.setItem("refreshToken", t),
  clear: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },
};

const notification = (() => {
  let shown = false;
  return (msg: string) => {
    if (shown) return;
    shown = true;
    console.error("[toast]", msg);
  };
})();

const logout = () => {
  tokenStorage.clear();
  window.location.href = "/login";
};

apiConfigAuthorized.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    (
      config.headers as Record<string, string>
    ).Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<void> | null = null;

async function refreshTokenPromise(): Promise<void> {
  const rt = tokenStorage.getRefreshToken();
  if (!rt) throw new Error("Refresh token invalid");
  const res = await axios.post("/auth/refresh", {
    refreshToken: rt,
  });
  const { accessToken, refreshToken } = res.data;
  tokenStorage.setAccessToken(accessToken);
  tokenStorage.setRefreshToken(refreshToken);
}

apiConfigAuthorized.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    const res = err.response;
    const config = err.config as Config;

    if (!res || res.status !== 401) return Promise.reject(err);

    if (config?.retry) return Promise.reject(err);

    config.retry = true;

    if (!refreshPromise) {
      refreshPromise = refreshTokenPromise()
        .catch((e) => {
          notification("Your session expired. Please sign in again.");
          logout();
          throw e;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    await refreshPromise;
    const accessToken = tokenStorage.getAccessToken();
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
    return apiConfigAuthorized(config);
  }
);

export { apiConfigAuthorized };
