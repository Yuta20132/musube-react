import { nextListOffset } from './listPagination';

describe('listPagination', () => {
  test('returns the next offset when a full page is loaded', () => {
    expect(nextListOffset(10, 10, 10)).toBe(10);
  });

  test('stops when the last page is short', () => {
    expect(nextListOffset(12, 2, 10)).toBeUndefined();
  });
});
