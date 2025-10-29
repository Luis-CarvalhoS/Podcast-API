import {
  PaginatedResult,
  PaginationMeta,
} from '../interfaces/paginated-result';

interface PaginateParams<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export function buildPaginatedResult<T>(
  params: PaginateParams<T>,
): PaginatedResult<T> {
  const { items, total, page, limit } = params;
  const count = items.length;
  const totalPages = Math.ceil(total / limit) || 1;

  const meta: PaginationMeta = {
    total,
    page,
    limit,
    count,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };

  return { data: items, meta };
}
