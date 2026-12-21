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

// API のカテゴリ ID は UUID。画面内の 1〜5 は表示と経路用。
export const CATEGORY_API_IDS: Record<CategoryId, string> = {
  1: '11111111-1111-4111-8111-000000000001',
  2: '11111111-1111-4111-8111-000000000002',
  3: '11111111-1111-4111-8111-000000000003',
  4: '11111111-1111-4111-8111-000000000004',
  5: '11111111-1111-4111-8111-000000000005',
};

const CATEGORY_NAME_TO_ID: Record<string, CategoryId> = {
  一般: 1,
  '大学・研究所': 2,
  企業: 3,
  医者: 4,
  管理者: 5,
  General: 1,
  Academic: 2,
  Corporate: 3,
  Medical: 4,
  Admin: 5,
  Administrator: 5,
};

const API_ID_TO_CATEGORY_ID: Record<string, CategoryId> = {
  [CATEGORY_API_IDS[1]]: 1,
  [CATEGORY_API_IDS[2]]: 2,
  [CATEGORY_API_IDS[3]]: 3,
  [CATEGORY_API_IDS[4]]: 4,
  [CATEGORY_API_IDS[5]]: 5,
};

export const ALL_CATEGORY_IDS: CategoryId[] = [1, 2, 3, 4, 5];

export const PUBLIC_CATEGORY_ID: CategoryId = 1;
export const UNIVERSITY_CATEGORY_ID: CategoryId = 2;
export const COMPANY_CATEGORY_ID: CategoryId = 3;
export const MEDICAL_CATEGORY_ID: CategoryId = 4;
export const ADMIN_CATEGORY_ID: CategoryId = 5;

export const AFFILIATION_UNVERIFIED_CATEGORY_IDS: CategoryId[] = [
  COMPANY_CATEGORY_ID,
  MEDICAL_CATEGORY_ID,
];

export const isCategoryId = (value: number): value is CategoryId => value >= 1 && value <= 5;

export const isAffiliationUnverifiedCategory = (categoryId: CategoryId): boolean =>
  AFFILIATION_UNVERIFIED_CATEGORY_IDS.includes(categoryId);

export const toApiCategoryId = (categoryId: CategoryId): string => CATEGORY_API_IDS[categoryId];

export const parseCategoryId = (value: unknown): CategoryId | null => {
  if (typeof value === 'string') {
    const mapped = API_ID_TO_CATEGORY_ID[value.trim().toLowerCase()];
    if (mapped) return mapped;
  }

  const numeric = Number(value);
  if (!Number.isInteger(numeric)) return null;
  return isCategoryId(numeric) ? numeric : null;
};

export const resolveUserCategoryId = (data: Record<string, unknown>): CategoryId | null => {
  const categoryId = parseCategoryId(data.category_id);
  if (categoryId) return categoryId;

  const categoryName = String(data.category ?? '').trim();
  return CATEGORY_NAME_TO_ID[categoryName] ?? null;
};

export const getAccessibleCategoryIds = (userCategoryId: CategoryId | null | undefined): CategoryId[] => {
  if (userCategoryId === ADMIN_CATEGORY_ID) {
    return [...ALL_CATEGORY_IDS];
  }
  if (userCategoryId === UNIVERSITY_CATEGORY_ID) {
    return [PUBLIC_CATEGORY_ID, UNIVERSITY_CATEGORY_ID];
  }
  // 企業・医療は所属確認が終わるまで、本人もその掲示板に入れない。
  return [PUBLIC_CATEGORY_ID];
};

export const canAccessCategory = (
  targetCategoryId: CategoryId,
  userCategoryId: CategoryId | null | undefined
): boolean => getAccessibleCategoryIds(userCategoryId).includes(targetCategoryId);

export const getSelectableMembershipCategoryIds = (
  currentCategoryId?: CategoryId | null
): CategoryId[] => {
  const selectable: CategoryId[] = [PUBLIC_CATEGORY_ID, UNIVERSITY_CATEGORY_ID];
  if (currentCategoryId && !selectable.includes(currentCategoryId)) {
    selectable.push(currentCategoryId);
  }
  return selectable;
};
