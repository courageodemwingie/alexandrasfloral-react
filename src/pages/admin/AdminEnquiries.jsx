
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminEnquiries,
  deleteAdminEnquiry,
} from '../../services/api.js';
import './AdminEnquiries.css';

const STATUS_OPTIONS = [
  { value: '', label: 'All enquiries' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
  { value: 'converted', label: 'Converted' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'cart', label: 'Cart enquiry' },
  { value: 'direct_product', label: 'Product enquiry' },
];

function formatMoney(amount, currency = 'NGN') {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function formatDate(value) {
  if (!value) return '—';

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function getStatusLabel(status) {
  return status ? status.replaceAll('_', ' ') : 'Unknown';
}

function canDelete(enquiry) {
  return enquiry.status !== 'converted' && !enquiry.converted_order_id;
}

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0,
    hasMore: false,
  });

  const loadEnquiries = useCallback(async (offset = 0, showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const result = await getAdminEnquiries({
        status,
        type,
        limit: 20,
        offset,
      });

      setEnquiries(result.enquiries || []);
      setPagination(
        result.pagination || {
          total: 0,
          limit: 20,
          offset: 0,
          hasMore: false,
        },
      );
    } catch (err) {
      setError(err.message || 'Unable to load enquiries.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [status, type]);

  useEffect(() => {
    loadEnquiries(0);
  }, [loadEnquiries]);

  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return enquiries;

    return enquiries.filter((enquiry) => {
      const searchableValues = [
        enquiry.enquiry_number,
        enquiry.customer_name,
        enquiry.whatsapp_number,
        enquiry.source,
        enquiry.enquiry_type,
        enquiry.delivery_city,
        enquiry.status,
      ];

      return searchableValues.some((value) =>
        String(value || '').toLowerCase().includes(query),
      );
    });
  }, [enquiries, search]);

  const newOnPage = enquiries.filter(
    (enquiry) => enquiry.status === 'new',
  ).length;

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPagination((current) => ({ ...current, offset: 0 }));
  };

  const goToPage = (offset) => {
    loadEnquiries(offset);
  };

  const handleDelete = async (enquiry) => {
    if (!canDelete(enquiry) || deletingId) return;

    const confirmed = window.confirm(
      `Delete enquiry ${enquiry.enquiry_number || ''}?\n\nThis will permanently delete the enquiry and its associated items. This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(enquiry.id);
    setError('');

    try {
      await deleteAdminEnquiry(enquiry.id);

      const nextTotal = Math.max(0, pagination.total - 1);
      const nextOffset =
        enquiries.length === 1 && pagination.offset > 0
          ? Math.max(0, pagination.offset - pagination.limit)
          : pagination.offset;

      setPagination((current) => ({
        ...current,
        total: nextTotal,
        offset: nextOffset,
      }));

      await loadEnquiries(nextOffset, true);
    } catch (err) {
      setError(err.message || 'Unable to delete this enquiry.');
    } finally {
      setDeletingId(null);
    }
  };

  const emptyMessage = search.trim()
    ? 'No enquiries on this page match your search.'
    : 'No enquiries found.';

  return (
    <div className="admin-enquiries-page">
      <div className="admin-enquiries-heading">
        <div>
          <span className="admin-page-eyebrow">CUSTOMER MANAGEMENT</span>
          <h1>Enquiries</h1>
          <p>
            Review customer requests and follow up before converting them into orders.
          </p>
        </div>

        <button
          type="button"
          className="admin-enquiries-refresh"
          onClick={() => loadEnquiries(pagination.offset, true)}
          disabled={loading || refreshing || Boolean(deletingId)}
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="admin-enquiries-summary">
        <div className="admin-enquiries-summary-card">
          <span>Total enquiries</span>
          <strong>{pagination.total}</strong>
        </div>

        <div className="admin-enquiries-summary-card">
          <span>New on this page</span>
          <strong>{newOnPage}</strong>
        </div>

        <div className="admin-enquiries-summary-card">
          <span>Showing on this page</span>
          <strong>{filteredEnquiries.length}</strong>
        </div>
      </div>

      <div className="admin-enquiries-toolbar">
        <div className="admin-enquiries-filters">
          <label>
            <span>Status</span>
            <select value={status} onChange={handleFilterChange(setStatus)}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Enquiry type</span>
            <select value={type} onChange={handleFilterChange(setType)}>
              {TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="admin-enquiries-search">
          <span>Search this page</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, phone or reference..."
          />
        </label>

        <span className="admin-enquiries-count">
          {pagination.total} {pagination.total === 1 ? 'enquiry' : 'enquiries'}
        </span>
      </div>

      {error && (
        <div className="admin-enquiries-error" role="alert">
          {error}
          <button type="button" onClick={() => loadEnquiries(0)}>
            Try again
          </button>
        </div>
      )}

      <div className="admin-enquiries-table-wrap">
        <table className="admin-enquiries-table">
          <thead>
            <tr>
              <th>Enquiry</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Items</th>
              <th>Estimated total</th>
              <th>Status</th>
              <th>Date received</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="admin-enquiries-empty">
                  Loading enquiries...
                </td>
              </tr>
            ) : filteredEnquiries.length === 0 ? (
              <tr>
                <td colSpan="8" className="admin-enquiries-empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              filteredEnquiries.map((enquiry) => (
                <tr key={enquiry.id}>
                  <td>
                    <strong>{enquiry.enquiry_number || 'Enquiry'}</strong>
                    <small>{enquiry.source || 'Website'}</small>
                  </td>

                  <td>
                    <strong>{enquiry.customer_name || 'Unknown customer'}</strong>
                    <small>{enquiry.whatsapp_number || 'No phone contact'}</small>
                  </td>

                  <td>
                    {enquiry.enquiry_type === 'cart' ? 'Cart' : 'Direct product'}
                  </td>

                  <td>{enquiry.item_count ?? 0}</td>

                  <td>
                    {formatMoney(enquiry.estimated_total, enquiry.currency)}
                  </td>

                  <td>
                    <span className={`admin-enquiry-status status-${enquiry.status}`}>
                      {getStatusLabel(enquiry.status)}
                    </span>
                  </td>

                  <td>{formatDate(enquiry.created_at)}</td>

                  <td>
                    <div className="admin-enquiry-actions">
                      <Link
                        to={`/admin/enquiries/${enquiry.id}`}
                        className="admin-enquiry-view-link"
                      >
                        View
                      </Link>

                      {canDelete(enquiry) && (
                        <button
                          type="button"
                          className="admin-enquiry-delete-button"
                          onClick={() => handleDelete(enquiry)}
                          disabled={Boolean(deletingId)}
                        >
                          {deletingId === enquiry.id ? 'Deleting...' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-enquiries-mobile-list">
        {loading ? (
          <p className="admin-enquiries-empty">Loading enquiries...</p>
        ) : filteredEnquiries.length === 0 ? (
          <p className="admin-enquiries-empty">{emptyMessage}</p>
        ) : (
          filteredEnquiries.map((enquiry) => (
            <div className="admin-enquiry-mobile-card-wrap" key={enquiry.id}>
              <Link
                to={`/admin/enquiries/${enquiry.id}`}
                className="admin-enquiry-mobile-card"
              >
                <div className="admin-enquiry-mobile-top">
                  <strong>{enquiry.enquiry_number || 'Enquiry'}</strong>
                  <span className={`admin-enquiry-status status-${enquiry.status}`}>
                    {getStatusLabel(enquiry.status)}
                  </span>
                </div>

                <strong>{enquiry.customer_name || 'Unknown customer'}</strong>
                <span>{enquiry.whatsapp_number || 'No phone contact'}</span>

                <div className="admin-enquiry-mobile-bottom">
                  <span>{enquiry.item_count ?? 0} items</span>
                  <strong>
                    {formatMoney(enquiry.estimated_total, enquiry.currency)}
                  </strong>
                </div>

                <small>{formatDate(enquiry.created_at)}</small>
              </Link>

              {canDelete(enquiry) && (
                <button
                  type="button"
                  className="admin-enquiry-delete-button admin-enquiry-mobile-delete"
                  onClick={() => handleDelete(enquiry)}
                  disabled={Boolean(deletingId)}
                >
                  {deletingId === enquiry.id ? 'Deleting...' : 'Delete enquiry'}
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="admin-enquiries-pagination">
        <button
          type="button"
          disabled={loading || pagination.offset === 0}
          onClick={() =>
            goToPage(Math.max(0, pagination.offset - pagination.limit))
          }
        >
          Previous
        </button>

        <span>
          {pagination.total === 0
            ? '0 results'
            : `${pagination.offset + 1}–${Math.min(
                pagination.offset + enquiries.length,
                pagination.total,
              )} of ${pagination.total}`}
        </span>

        <button
          type="button"
          disabled={loading || !pagination.hasMore}
          onClick={() => goToPage(pagination.offset + pagination.limit)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
