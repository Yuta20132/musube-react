import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

jest.mock('./utils/apiClient', () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.reject(new Error('unauthenticated'))),
    post: jest.fn(() => Promise.reject(new Error('unauthenticated'))),
  },
  getCsrfToken: () => null,
}));

test('renders the public top page for guests', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  await waitFor(() => {
    expect(screen.getAllByRole('button', { name: 'ログイン' }).length).toBeGreaterThan(0);
  });
});
