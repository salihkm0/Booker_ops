"use client";

import { Button } from "@booker-ops/ui";

export function TablePaginationFooter({
  totalItems,
  page,
  pageSize,
  onPageChange,
}: {
  totalItems: number;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  return (
    <div className="bo-table-footer">
      <span style={{ fontVariantNumeric: "tabular-nums" }}>
        {totalItems === 0
          ? "Showing 0 records"
          : `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, totalItems)} of ${totalItems} records`}
      </span>
      {totalPages > 1 ? (
        <div className="bo-table-pager">
          <Button
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            size="sm"
            variant="secondary"
          >
            Previous
          </Button>
          <span style={{ padding: "0 6px", fontVariantNumeric: "tabular-nums" }}>
            Page {safePage} of {totalPages}
          </span>
          <Button
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            size="sm"
            variant="secondary"
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
