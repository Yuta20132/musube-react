export const readAndStripQueryToken = (search: string): string | null => {
  const params = new URLSearchParams(search);
  const token = params.get('token');

  if (token && typeof window !== 'undefined') {
    params.delete('token');
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', nextUrl);
  }

  return token;
};
