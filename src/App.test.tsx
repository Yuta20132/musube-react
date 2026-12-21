import { getPasswordPolicyError } from './utils/passwordPolicy';
import { getAccessibleCategoryIds } from './utils/categoryAccess';

test('password and board rules match the current screen policy', () => {
  expect(getPasswordPolicyError('short')).not.toBeNull();
  expect(getAccessibleCategoryIds(3)).toEqual([1]);
});
