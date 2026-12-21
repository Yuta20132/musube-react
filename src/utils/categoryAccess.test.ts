import {
  canAccessCategory,
  getAccessibleCategoryIds,
  parseCategoryId,
  resolveUserCategoryId,
  toApiCategoryId,
} from './categoryAccess';

describe('categoryAccess', () => {
  test('maps numeric and UUID category identifiers', () => {
    expect(parseCategoryId(1)).toBe(1);
    expect(parseCategoryId('2')).toBe(2);
    expect(parseCategoryId('11111111-1111-4111-8111-000000000003')).toBe(3);
    expect(toApiCategoryId(2)).toBe('11111111-1111-4111-8111-000000000002');
  });

  test('resolves the current user category from UUID or name', () => {
    expect(
      resolveUserCategoryId({
        category_id: '11111111-1111-4111-8111-000000000002',
        category: '大学・研究所',
      })
    ).toBe(2);
    expect(resolveUserCategoryId({ category: '一般' })).toBe(1);
  });

  test('keeps company and medical boards closed to non-admin users', () => {
    expect(getAccessibleCategoryIds(3)).toEqual([1]);
    expect(getAccessibleCategoryIds(4)).toEqual([1]);
    expect(canAccessCategory(3, 3)).toBe(false);
    expect(canAccessCategory(2, 2)).toBe(true);
    expect(getAccessibleCategoryIds(5)).toEqual([1, 2, 3, 4, 5]);
  });
});
