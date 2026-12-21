export const THREAD_PAGE_SIZE = 10;
export const POST_PAGE_SIZE = 5;
export const COMMENT_PAGE_SIZE = 20;
export const LIST_MAX_LIMIT = 100;

export const nextListOffset = (
  loadedCount: number,
  lastPageCount: number,
  pageSize: number
): number | undefined => (lastPageCount === pageSize ? loadedCount : undefined);

export const hasMorePages = (lastPageCount: number, pageSize: number): boolean =>
  lastPageCount === pageSize;
