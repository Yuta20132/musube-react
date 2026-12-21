const EMAIL_LINK_PATHS = new Set(['/verify', '/verify-profile', '/reset-password']);

const tokensByPath = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const readSearchParams = (search: string): URLSearchParams =>
  new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

export const stripTokenQuery = (search: string): { token: string | null; nextSearch: string } => {
  const params = readSearchParams(search);
  const token = params.get('token');
  params.delete('token');
  const next = params.toString();
  return {
    token: token && token.trim() ? token : null,
    nextSearch: next ? `?${next}` : '',
  };
};

export const captureEmailLinkTokenFromLocation = (
  pathname: string = window.location.pathname,
  search: string = window.location.search,
  hash: string = window.location.hash
): string | null => {
  if (!EMAIL_LINK_PATHS.has(pathname)) {
    return tokensByPath.get(pathname) ?? null;
  }

  const { token, nextSearch } = stripTokenQuery(search);
  if (token) {
    tokensByPath.set(pathname, token);
    const currentUrl = `${pathname}${search}${hash}`;
    const nextUrl = `${pathname}${nextSearch}${hash}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
    return token;
  }

  return tokensByPath.get(pathname) ?? null;
};

export const peekEmailLinkToken = (pathname: string): string | null => tokensByPath.get(pathname) ?? null;

export const clearEmailLinkToken = (pathname: string): void => {
  tokensByPath.delete(pathname);
  inFlightRequests.delete(pathname);
};

export const runEmailLinkRequest = <T,>(pathname: string, request: () => Promise<T>): Promise<T> => {
  const existing = inFlightRequests.get(pathname);
  if (existing) {
    return existing as Promise<T>;
  }

  const pending = request().finally(() => {
    if (inFlightRequests.get(pathname) === pending) {
      inFlightRequests.delete(pathname);
    }
  });
  inFlightRequests.set(pathname, pending);
  return pending;
};

export const resetEmailLinkTokensForTests = (): void => {
  tokensByPath.clear();
  inFlightRequests.clear();
};
