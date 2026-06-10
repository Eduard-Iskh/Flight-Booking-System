import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

import { IAuthResponse } from "../interfaces/Auth/IAuthResponse";
import { config } from "../config";


export const $apiAuth = axios.create({
  baseURL: 
		`http://${config.server.auth.host}:${config.server.auth.port}/api/v1`,
});
export const $apiUser = axios.create({
  baseURL: 
		`http://${config.server.auth.host}:${config.server.auth.port}/api/v1`,
});
export const $apiGateway= axios.create({
  baseURL: 
		`http://${config.server.gateway.host}:${config.server.gateway.port}/api/v1`,
});
export const $apiStatistics= axios.create({
  baseURL: 
		`http://${config.server.statistics.host}:${config.server.statistics.port}/api/v1`,
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _isRetry?: boolean
}

function attachAuthInterceptors(api: AxiosInstance) {
  api.interceptors.request.use((requestConfig: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      requestConfig.headers.Authorization = `Bearer ${accessToken}`;
    }
    return requestConfig;
  });

  api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as RetryableRequestConfig | undefined;
      const refreshToken = localStorage.getItem("refreshToken");

      if (
        error.response?.status !== 401
        || !originalRequest
        || originalRequest._isRetry
        || !refreshToken
      ) {
        return Promise.reject(error);
      }

      originalRequest._isRetry = true;
      try {
        const response = await $apiAuth.post<IAuthResponse>(
          "/user/refresh/",
          { refresh_token: refreshToken },
        );
        localStorage.setItem("accessToken", response.data.access_token as string);
        return api.request(originalRequest);
      } catch (refreshError) {
        localStorage.clear();
        return Promise.reject(refreshError);
      }
    },
  );
}

attachAuthInterceptors($apiUser);
attachAuthInterceptors($apiGateway);
attachAuthInterceptors($apiStatistics);
