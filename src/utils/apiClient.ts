import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { redirectToLoginAfterUnauthorized, shouldRedirectToLogin } from './sessionExpiry';

const apiUrl = process.env.REACT_APP_API_URL;

// CSRFトークンを取得する関数
const getCsrfToken = (): string | null => {
  // Cookieからcsrftokenを取得
  const name = 'csrftoken';
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
};

// axiosインスタンスの作成
const apiClient: AxiosInstance = axios.create({
  baseURL: apiUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// リクエストインターセプター：CSRFトークンを自動的に追加
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // POST, PUT, PATCH, DELETEリクエストにCSRFトークンを追加
    if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        config.headers['X-CSRFToken'] = csrfToken;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// レスポンスインターセプター：エラーハンドリングの改善
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // CSRFエラーの場合の処理
    if (
      process.env.NODE_ENV === 'development' &&
      error.response?.status === 403 &&
      error.response?.data?.detail?.includes('CSRF')
    ) {
      console.warn('CSRF token validation failed. Please refresh the page.');
    }
    
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', error);
    }

    if (error.response?.status === 401 && shouldRedirectToLogin(String(error.config?.url ?? ''))) {
      redirectToLoginAfterUnauthorized();
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
export { getCsrfToken };
