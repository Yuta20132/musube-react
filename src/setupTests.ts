// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

jest.mock('axios', () => {
  const axiosMock = {
    get: jest.fn(() => Promise.reject(new Error('unauthenticated'))),
    post: jest.fn(() => Promise.reject(new Error('request failed'))),
    put: jest.fn(() => Promise.reject(new Error('request failed'))),
    delete: jest.fn(() => Promise.reject(new Error('request failed'))),
    isAxiosError: (error: unknown) =>
      Boolean(error && typeof error === 'object' && 'isAxiosError' in error && (error as { isAxiosError?: boolean }).isAxiosError),
    create: jest.fn(),
  };

  axiosMock.create.mockReturnValue({
    get: axiosMock.get,
    post: axiosMock.post,
    put: axiosMock.put,
    delete: axiosMock.delete,
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  });

  return {
    __esModule: true,
    default: axiosMock,
    ...axiosMock,
  };
});
