export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}
