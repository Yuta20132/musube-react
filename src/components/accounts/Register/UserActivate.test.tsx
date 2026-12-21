import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import UserActivate from './UserActivate';
import { resetEmailLinkTokensForTests } from '../../../utils/emailLinkToken';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('UserActivate', () => {
  beforeEach(() => {
    resetEmailLinkTokensForTests();
    mockedAxios.post.mockReset();
    window.history.replaceState({}, '', '/verify?token=sample-token');
  });

  afterEach(() => {
    resetEmailLinkTokensForTests();
    window.history.replaceState({}, '', '/');
  });

  test('strips the query token and verifies with the in-memory value', async () => {
    mockedAxios.post.mockResolvedValue({ data: 'ok' });

    render(
      <MemoryRouter>
        <UserActivate />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('アカウントが正常にアクティベートされました。')).toBeInTheDocument();
    });

    expect(window.location.search).toBe('');
    expect(mockedAxios.post).toHaveBeenCalledWith(expect.stringContaining('/users/verify'), {
      token: 'sample-token',
    });
  });

  test('retries without putting the token back in the URL', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('failed')).mockResolvedValueOnce({ data: 'ok' });

    render(
      <MemoryRouter>
        <UserActivate />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'リトライ' })).toBeInTheDocument();
    });
    expect(window.location.search).toBe('');

    await userEvent.click(screen.getByRole('button', { name: 'リトライ' }));

    await waitFor(() => {
      expect(screen.getByText('アカウントが正常にアクティベートされました。')).toBeInTheDocument();
    });
    expect(window.location.href).not.toContain('token=');
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
  });
});
