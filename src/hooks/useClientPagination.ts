import { useMemo, useState } from "react";

export const PAGE_SIZE_OPTIONS = [6, 10, 20, 30] as const;

/**
 * Client-side pagination for DataTable's `pagination` prop.
 * The safe page is clamped so filtering never lands on an empty page.
 */
export const useClientPagination = <T,>(data: T[], initialPageSize = 6) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const setPageSize = (size: number) => {
    setPageSizeState(size);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  const pagedData = useMemo(
    () => data.slice(start, start + pageSize),
    [data, start, pageSize]
  );

  return {
    pagedData,
    setPage,
    pageSize,
    setPageSize,
    pagination: {
      page: safePage,
      limit: pageSize,
      total: data.length,
      totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1,
    },
  };
};
