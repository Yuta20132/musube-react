export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_BYTES = 72;
export const PASSWORD_RULE_TEXT = 'パスワードは10文字以上、72バイト以内で入力してください';

export const passwordCharacterCount = (password: string): number => Array.from(password).length;

export const passwordByteLength = (password: string): number => {
  let bytes = 0;
  for (const character of password) {
    const codePoint = character.codePointAt(0) ?? 0;
    if (codePoint <= 0x7f) {
      bytes += 1;
    } else if (codePoint <= 0x7ff) {
      bytes += 2;
    } else if (codePoint <= 0xffff) {
      bytes += 3;
    } else {
      bytes += 4;
    }
  }
  return bytes;
};

export const getPasswordPolicyError = (password: string): string | null => {
  if (passwordCharacterCount(password) < PASSWORD_MIN_LENGTH) {
    return PASSWORD_RULE_TEXT;
  }
  if (passwordByteLength(password) > PASSWORD_MAX_BYTES) {
    return PASSWORD_RULE_TEXT;
  }
  return null;
};
