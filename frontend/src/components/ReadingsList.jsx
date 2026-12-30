import { useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateUtils';

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const items = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push('...');
    }
    items.push(sorted[i]);
  }
  return items;
}

export default function ReadingsList({
  readings,
  pagination,
  loading,
  editingId = null,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function handleConfirmDelete(id) {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );
  const pageItems = buildPageNumbers(pagination.page, pagination.totalPages);

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2>Reading history</h2>
          <p className="muted-text">
            {pagination.total} total reading{pagination.total === 1 ? '' : 's'} ·
            newest dates shown first
          </p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading your readings...</div>
      ) : readings.length === 0 ? (
        <div className="empty-state">
          <p>No readings recorded yet.</p>
          <p className="muted-text">
            Use the reading form to log your first blood glucose reading.
          </p>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="readings-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">Date</th>
                  <th role="columnheader" scope="col">Time slot</th>
                  <th role="columnheader" scope="col">Glucose</th>
                  <th role="columnheader" scope="col" className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {readings.map((reading) => {
                  const isConfirming = confirmDeleteId === reading.id;
                  const isBeingEdited = editingId === reading.id;

                  return (
                    <tr
                      key={reading.id}
                      role="row"
                      className={isBeingEdited ? 'editing-row' : undefined}
                    >
                      <td className="date-cell" role="cell">
                        {formatDisplayDate(reading.date)}
                      </td>
                      <td className="reading-slot-cell" role="cell">
                        <span className="slot-pill">{reading.slot}</span>
                      </td>
                      <td className="numeric-cell" role="cell">
                        <strong>{reading.value}</strong>{' '}
                        <span className="unit">mg/dl</span>
                      </td>
                      <td className="actions-col" role="cell">
                        {isConfirming ? (
                          <div className="inline-actions">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={deletingId === reading.id}
                              onClick={() => handleConfirmDelete(reading.id)}
                            >
                              {deletingId === reading.id ? '...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-actions">
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => onEdit(reading)}
                              aria-label={`Edit ${reading.slot} reading on ${reading.date}`}
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost-danger btn-sm"
                              onClick={() => setConfirmDeleteId(reading.id)}
                              aria-label={`Delete ${reading.slot} reading on ${reading.date}`}
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pagination-bar" aria-label="Readings pagination">
            <div className="pagination-info">
              <span className="muted-text">
                Showing <strong>{startItem}–{endItem}</strong> of{' '}
                <strong>{pagination.total}</strong>
              </span>
              {onLimitChange && (
                <label className="page-size-control">
                  <span className="muted-text">Rows:</span>
                  <select
                    aria-label="Rows per page"
                    value={pagination.limit}
                    onChange={(e) => onLimitChange(Number(e.target.value))}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </label>
              )}
            </div>

            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => onPageChange(pagination.page - 1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                <span className="pagination-step-label">Previous</span>
              </button>

              <div className="page-numbers">
                {pageItems.map((item, idx) =>
                  item === '...' ? (
                    <span key={`ellipsis-${idx}`} className="page-ellipsis">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      className={
                        item === pagination.page
                          ? 'page-num-btn active'
                          : 'page-num-btn'
                      }
                      aria-current={item === pagination.page ? 'page' : undefined}
                      onClick={() => onPageChange(item)}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => onPageChange(pagination.page + 1)}
              >
                <span className="pagination-step-label">Next</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
