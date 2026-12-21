import axios from 'axios';

export const getApiErrorStatus = (error: unknown): number | undefined => {
  if (axios.isAxiosError(error)) {
    return error.response?.status;
  }
  return undefined;
};

export const getApiErrorText = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return '';
  }

  const data = error.response?.data;
  if (typeof data === 'string') {
    return data.trim();
  }
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record.message === 'string') return record.message;
    if (typeof record.detail === 'string') return record.detail;
  }
  return '';
};

export const getUnauthenticatedAwareMessage = (error: unknown, fallback: string): string => {
  const status = getApiErrorStatus(error);
  if (status === 401) {
    return 'ログインが必要です。再度ログインしてください。';
  }
  if (status === 429) {
    return 'リクエストが多すぎます。しばらくしてから再度お試しください。';
  }
  return getApiErrorText(error) || fallback;
};
