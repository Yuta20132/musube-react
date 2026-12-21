import {
  canAccessCategory,
  getAccessibleCategoryIds,
  isUiSelectableMemberCategory,
} from './categoryAccess';

describe('categoryAccess', () => {
  test('hides company and medical boards for every account', () => {
    expect(getAccessibleCategoryIds(1)).toEqual([1]);
    expect(getAccessibleCategoryIds(2)).toEqual([1, 2]);
    expect(getAccessibleCategoryIds(3)).toEqual([1]);
    expect(getAccessibleCategoryIds(4)).toEqual([1]);
    expect(getAccessibleCategoryIds(5)).toEqual([1, 2, 5]);
    expect(canAccessCategory(3, 3)).toBe(false);
    expect(canAccessCategory(4, 5)).toBe(false);
  });

  test('allows only general and university membership on screens', () => {
    expect(isUiSelectableMemberCategory(1)).toBe(true);
    expect(isUiSelectableMemberCategory(2)).toBe(true);
    expect(isUiSelectableMemberCategory(3)).toBe(false);
    expect(isUiSelectableMemberCategory(4)).toBe(false);
  });
});
