import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ResetPassword from './ResetPassword';
import { resetEmailLinkTokensForTests } from '../../../utils/emailLinkToken';

describe('ResetPassword', () => {
  beforeEach(() => {
    resetEmailLinkTokensForTests();
    window.history.replaceState({}, '', '/reset-password?token=sample-token');
  });

  afterEach(() => {
    resetEmailLinkTokensForTests();
    window.history.replaceState({}, '', '/');
  });

  test('accepts a query token and removes it from the URL', () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    expect(screen.getByText('パスワード再設定')).toBeInTheDocument();
    expect(window.location.search).toBe('');
    expect(window.location.href).not.toContain('token=');
  });
});
