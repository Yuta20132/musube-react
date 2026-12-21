export type CategoryId = 1 | 2 | 3 | 4 | 5;

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  1: '一般',
  2: '大学・研究所',
  3: '企業',
  4: '医者',
  5: '管理者',
};

export const BOARD_LABELS: Record<CategoryId, string> = {
  1: '一般掲示板',
  2: '大学・研究所掲示板',
  3: '企業掲示板',
  4: '医者掲示板',
  5: '管理者掲示板',
};

export const CATEGORY_API_IDS: Record<CategoryId, string> = {
  1: '11111111-1111-4111-8111-000000000001',
  2: '11111111-1111-4111-8111-000000000002',
  3: '11111111-1111-4111-8111-000000000003',
  4: '11111111-1111-4111-8111-000000000004',
  5: '11111111-1111-4111-8111-000000000005',
};

const CATEGORY_NAME_TO_ID: Record<string, CategoryId> = {
  '一般': 1,
  '大学・研究所': 2,
  '企業': 3,
  '医者': 4,
  '管理者': 5,
  'General': 1,
  'Academic': 2,
  'Corporate': 3,
  'Medical': 4,
  'Admin': 5,
  'Administrator': 5,
};

const API_ID_TO_CATEGORY: Record<string, CategoryId> = {
  [CATEGORY_API_IDS[1]]: 1,
  [CATEGORY_API_IDS[2]]: 2,
  [CATEGORY_API_IDS[3]]: 3,
  [CATEGORY_API_IDS[4]]: 4,
  [CATEGORY_API_IDS[5]]: 5,
};

export const ALL_CATEGORY_IDS: CategoryId[] = [1, 2, 3, 4, 5];

export const UI_BOARD_CATEGORY_IDS: CategoryId[] = [1, 2, 5];

export const UI_MEMBER_CATEGORY_IDS: CategoryId[] = [1, 2];

export const RESTRICTED_CATEGORY_IDS: CategoryId[] = [3, 4];

export const isCategoryId = (value: number): value is CategoryId =>
  value >= 1 && value <= 5;

export const parseCategoryId = (value: unknown): CategoryId | null => {
  if (typeof value === 'string') {
    const mapped = API_ID_TO_CATEGORY[value.trim().toLowerCase()];
    if (mapped) return mapped;
  }
  const numeric = Number(value);
  if (!Number.isInteger(numeric)) return null;
  return isCategoryId(numeric) ? numeric : null;
};

export const toApiCategoryId = (value: unknown): string | null => {
  const categoryId = parseCategoryId(value);
  return categoryId ? CATEGORY_API_IDS[categoryId] : null;
};

export const isRestrictedCategory = (value: unknown): boolean => {
  const categoryId = parseCategoryId(value);
  return categoryId === 3 || categoryId === 4;
};

export const resolveUserCategoryId = (data: Record<string, unknown>): CategoryId | null => {
  const categoryId = parseCategoryId(data.category_id);
  if (categoryId) return categoryId;

  const categoryName = String(data.category ?? '').trim();
  return CATEGORY_NAME_TO_ID[categoryName] ?? null;
};

export const getAccessibleCategoryIds = (userCategoryId: CategoryId | null | undefined): CategoryId[] => {
  if (userCategoryId === 5) {
    return [...UI_BOARD_CATEGORY_IDS];
  }
  if (userCategoryId === 2) {
    return [1, 2];
  }
  return [1];
};

export const isUiSelectableMemberCategory = (value: unknown): boolean => {
  const categoryId = parseCategoryId(value);
  return categoryId === 1 || categoryId === 2;
};

export const canAccessCategory = (targetCategoryId: CategoryId, userCategoryId: CategoryId | null | undefined): boolean =>
  getAccessibleCategoryIds(userCategoryId).includes(targetCategoryId);
