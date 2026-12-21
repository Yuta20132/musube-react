import axios from 'axios';

const PUBLIC_PATHS = [
  '/',
  '/register_form',
  '/login',
  '/forgot-password',
  '/reset-password',
  '/send-mail',
  '/verify',
  '/verify-profile',
  '/policy',
  '/login-success',
];

let installed = false;

const requestUrl = (url?: string): string => url ?? '';

const isLoginRequest = (url?: string): boolean => requestUrl(url).includes('/users/login');

const isCurrentUserCheck = (url?: string): boolean => requestUrl(url).includes('/users/me');

export const shouldRedirectToLogin = (url?: string): boolean => {
  if (isLoginRequest(url)) {
    return false;
  }

  const path = window.location.pathname;
  if (path === '/login' || path.startsWith('/login?')) {
    return false;
  }

  if (isCurrentUserCheck(url) && PUBLIC_PATHS.includes(path)) {
    return false;
  }

  return true;
};

export const redirectToLoginAfterUnauthorized = (): void => {
  if (window.location.pathname === '/login') {
    return;
  }
  window.location.assign('/login?reason=session');
};

export const installUnauthorizedRedirect = (): void => {
  if (installed) {
    return;
  }
  installed = true;

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401 && shouldRedirectToLogin(error?.config?.url)) {
        redirectToLoginAfterUnauthorized();
      }
      return Promise.reject(error);
    }
  );
};
