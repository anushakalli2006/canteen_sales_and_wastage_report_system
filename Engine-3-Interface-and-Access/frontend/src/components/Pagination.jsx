function Pagination({
  totalItems,
  currentPage,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * rowsPerPage + 1;
  const end = Math.min(totalItems, safePage * rowsPerPage);

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="pagination-bar" role="navigation" aria-label="Table pagination">
      <div className="pagination-info">
        <span>
          Showing {start}–{end} of {totalItems}
        </span>

        <label className="rows-per-page-label">
          Rows per page:
          <select
            value={rowsPerPage}
            onChange={(e) => {
              onRowsPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            aria-label="Rows per page"
          >
            {[5, 10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            Previous
          </button>

          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              className={`page-btn ${num === safePage ? "active" : ""}`}
              onClick={() => onPageChange(num)}
              aria-current={num === safePage ? "page" : undefined}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            className="page-btn"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Pagination;
