import {
  getPasswordPolicyError,
  PASSWORD_RULE_TEXT,
  passwordByteLength,
} from './passwordPolicy';

describe('passwordPolicy', () => {
  test('rejects passwords shorter than 10 characters', () => {
    expect(getPasswordPolicyError('123456789')).toBe(PASSWORD_RULE_TEXT);
  });

  test('accepts passwords of 10 characters within 72 bytes', () => {
    expect(getPasswordPolicyError('1234567890')).toBeNull();
  });

  test('rejects passwords longer than 72 bytes', () => {
    const password = 'あ'.repeat(25);
    expect(passwordByteLength(password)).toBeGreaterThan(72);
    expect(getPasswordPolicyError(password)).toBe(PASSWORD_RULE_TEXT);
  });
});
