import {
  captureEmailLinkTokenFromLocation,
  clearEmailLinkToken,
  peekEmailLinkToken,
  resetEmailLinkTokensForTests,
  runEmailLinkRequest,
  stripTokenQuery,
} from './emailLinkToken';

describe('emailLinkToken', () => {
  beforeEach(() => {
    resetEmailLinkTokensForTests();
    window.history.replaceState({}, '', '/verify?token=sample-token&from=mail');
  });

  afterEach(() => {
    resetEmailLinkTokensForTests();
    window.history.replaceState({}, '', '/');
  });

  test('removes only the token query and keeps other parameters', () => {
    expect(stripTokenQuery('?token=sample-token&from=mail')).toEqual({
      token: 'sample-token',
      nextSearch: '?from=mail',
    });
  });

  test('reads a query token, strips it from the URL, and keeps it in memory', () => {
    const token = captureEmailLinkTokenFromLocation('/verify', '?token=sample-token&from=mail', '');

    expect(token).toBe('sample-token');
    expect(window.location.pathname).toBe('/verify');
    expect(window.location.search).toBe('?from=mail');
    expect(peekEmailLinkToken('/verify')).toBe('sample-token');
  });

  test('reuses the in-memory token after the query is gone', () => {
    captureEmailLinkTokenFromLocation('/verify', '?token=sample-token', '');
    window.history.replaceState({}, '', '/verify');

    expect(captureEmailLinkTokenFromLocation('/verify', '', '')).toBe('sample-token');
    expect(window.location.search).toBe('');
  });

  test('does not restore the token to the URL after retry-style recapture', () => {
    captureEmailLinkTokenFromLocation('/reset-password', '?token=sample-token', '');
    const retried = captureEmailLinkTokenFromLocation('/reset-password', window.location.search, '');

    expect(retried).toBe('sample-token');
    expect(window.location.href).not.toContain('token=');
  });

  test('reuses an in-flight verification request', async () => {
    let calls = 0;
    const request = () => {
      calls += 1;
      return Promise.resolve('ok');
    };

    const [first, second] = await Promise.all([
      runEmailLinkRequest('/verify', request),
      runEmailLinkRequest('/verify', request),
    ]);

    expect(first).toBe('ok');
    expect(second).toBe('ok');
    expect(calls).toBe(1);
  });

  test('clears the in-memory token', () => {
    captureEmailLinkTokenFromLocation('/verify-profile', '?token=sample-token', '');
    clearEmailLinkToken('/verify-profile');
    window.history.replaceState({}, '', '/verify-profile');

    expect(captureEmailLinkTokenFromLocation('/verify-profile', '', '')).toBeNull();
  });
});
