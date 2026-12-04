import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  getAdminEnquiry,
  updateAdminEnquiry,
  convertAdminEnquiry,
  deleteAdminEnquiry,
} from '../../services/api.js';

import './AdminEnquiryDetails.css';

function formatMoney(amount, currency = 'NGN') {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function formatDate(value) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatDateInput(value) {
  if (!value) return '';

  return String(value).slice(0, 10);
}

function getWhatsAppLink(number) {
  const cleaned = String(number || '').replace(/\D/g, '');
  return cleaned ? `https://wa.me/${cleaned}` : '';
}

function getStatusLabel(status) {
  return status ? status.replaceAll('_', ' ') : 'Unknown';
}

function getOptionsText(options) {
  if (!options) return '';

  if (typeof options === 'string') {
    try {
      options = JSON.parse(options);
    } catch {
      return options;
    }
  }

  if (Array.isArray(options)) {
    return options
      .map((option) => {
        if (typeof option === 'string') return option;
        return option.label || option.name || option.value || '';
      })
      .filter(Boolean)
      .join(', ');
  }

  if (typeof options === 'object') {
    return Object.entries(options)
      .map(([key, value]) => {
        const displayValue =
          typeof value === 'object'
            ? value.label || value.name || value.value
            : value;

        return `${key}: ${displayValue}`;
      })
      .join(', ');
  }

  return String(options);
}

export default function AdminEnquiryDetails() {
  const { enquiryId } = useParams();
  const navigate = useNavigate();

  const [enquiry, setEnquiry] = useState(null);
  const [form, setForm] = useState({
    customerName: '',
    whatsappNumber: '',
    deliveryCity: '',
    deliveryAddress: '',
    deliveryNotes: '',
    requestedDeliveryDate: '',
    status: 'new',
  });

  const [conversion, setConversion] = useState({
    orderChannel: 'whatsapp',
    paymentAmount: '0',
    paymentMethod: 'bank_transfer',
    paymentReference: '',
    paymentNotes: '',
    paymentDate: new Date().toISOString().slice(0, 10),
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showConversion, setShowConversion] = useState(false);

  const loadEnquiry = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const result = await getAdminEnquiry(enquiryId);
      const data = result.enquiry;

      setEnquiry(data);
      setForm({
        customerName: data.customer_name || '',
        whatsappNumber: data.whatsapp_number || '',
        deliveryCity: data.delivery_city || '',
        deliveryAddress: data.delivery_address || '',
        deliveryNotes: data.delivery_notes || '',
        requestedDeliveryDate: formatDateInput(data.requested_delivery_date),
        status: data.status || 'new',
      });
    } catch (err) {
      setError(err.message || 'Unable to load this enquiry.');
    } finally {
      setLoading(false);
    }
  }, [enquiryId]);

  useEffect(() => {
    loadEnquiry();
  }, [loadEnquiry]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleConversionChange = (event) => {
    const { name, value } = event.target;

    setConversion((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError('');
    setNotice('');

    try {
      await updateAdminEnquiry(enquiryId, {
        ...form,
        requestedDeliveryDate: form.requestedDeliveryDate || null,
      });

      setNotice('Enquiry details saved successfully.');
      await loadEnquiry();
    } catch (err) {
      setError(err.message || 'Unable to save enquiry details.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (enquiry?.status === 'converted' || enquiry?.converted_order_id) {
      setError('Converted enquiries cannot be deleted.');
      return;
    }

    const confirmed = window.confirm(
      'Delete this enquiry permanently? This action cannot be undone.'
    );

    if (!confirmed) return;

    setDeleting(true);
    setError('');
    setNotice('');

    try {
      await deleteAdminEnquiry(enquiryId);
      navigate('/admin/enquiries', {
        state: { notice: 'Enquiry deleted successfully.' },
      });
    } catch (err) {
      setError(err.message || 'Unable to delete this enquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const handleConvert = async (event) => {
    event.preventDefault();

    if (!window.confirm(
      'Convert this enquiry into an official order? This action cannot be undone.',
    )) {
      return;
    }

    setConverting(true);
    setError('');
    setNotice('');

    try {
      const result = await convertAdminEnquiry(enquiryId, {
        orderChannel: conversion.orderChannel,
        paymentAmount: conversion.paymentAmount || '0',
        paymentMethod: Number(conversion.paymentAmount) > 0
          ? conversion.paymentMethod
          : null,
        paymentReference: conversion.paymentReference,
        paymentNotes: conversion.paymentNotes,
        paymentDate: conversion.paymentDate,
      });

      const orderId = result.order?.id;

      if (orderId) {
        navigate(`/admin/orders/${orderId}`);
        return;
      }

      setNotice('Enquiry converted successfully.');
      await loadEnquiry();
      setShowConversion(false);
    } catch (err) {
      setError(err.message || 'Unable to convert this enquiry.');
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-enquiry-details-page">
        <p className="admin-enquiry-loading">Loading enquiry...</p>
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="admin-enquiry-details-page">
        <Link to="/admin/enquiries" className="admin-enquiry-back">
          ← Back to enquiries
        </Link>
        <div className="admin-enquiry-message error">
          {error || 'This enquiry could not be found.'}
        </div>
      </div>
    );
  }

  const whatsappLink = getWhatsAppLink(enquiry.whatsapp_number);
  const isConverted = enquiry.status === 'converted';
  const canConvert = !isConverted && enquiry.status !== 'closed';

  return (
    <div className="admin-enquiry-details-page">
      <Link to="/admin/enquiries" className="admin-enquiry-back">
        ← Back to enquiries
      </Link>

      <div className="admin-enquiry-details-heading">
        <div>
          <span className="admin-enquiry-eyebrow">CUSTOMER ENQUIRY</span>
          <h1>{enquiry.enquiry_number || 'Enquiry details'}</h1>
          <p>Received {formatDate(enquiry.created_at)}</p>
        </div>

        <div className="admin-enquiry-heading-actions">
          <span className={`admin-enquiry-status status-${enquiry.status}`}>
            {getStatusLabel(enquiry.status)}
          </span>

          {!isConverted && !enquiry.converted_order_id && (
            <button
              type="button"
              className="admin-enquiry-delete-button"
              onClick={handleDelete}
              disabled={deleting || saving || converting}
            >
              {deleting ? 'Deleting...' : 'Delete enquiry'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="admin-enquiry-message error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="admin-enquiry-message success" role="status">
          {notice}
        </div>
      )}

      {isConverted && enquiry.converted_order_id && (
        <div className="admin-enquiry-converted-notice">
          This enquiry has been converted into an order.
          <Link to={`/admin/orders/${enquiry.converted_order_id}`}>
            View order
          </Link>
        </div>
      )}

      <div className="admin-enquiry-details-grid">
        <main className="admin-enquiry-main-column">
          <section className="admin-enquiry-panel">
            <div className="admin-enquiry-panel-heading">
              <div>
                <h2>Customer and delivery details</h2>
                <p>Update the information provided by the customer.</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="admin-enquiry-form">
              <div className="admin-enquiry-form-grid">
                <label>
                  Sender name
                  <input
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    required
                    disabled={isConverted}
                  />
                </label>

                <label>
                  Email address (optional)
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    disabled={isConverted}
                  />
                </label>

                <label>
                  Phone contact
                  <input
                    name="whatsappNumber"
                    value={form.whatsappNumber}
                    onChange={handleChange}
                    disabled={isConverted}
                  />
                </label>

                <label>
                  Delivery city
                  <input
                    name="deliveryCity"
                    value={form.deliveryCity}
                    onChange={handleChange}
                    disabled={isConverted}
                  />
                </label>

                <label>
                  Requested delivery date
                  <input
                    type="date"
                    name="requestedDeliveryDate"
                    value={form.requestedDeliveryDate}
                    onChange={handleChange}
                    disabled={isConverted}
                  />
                </label>

                <label className="full-width">
                  Delivery address
                  <textarea
                    name="deliveryAddress"
                    rows="3"
                    value={form.deliveryAddress}
                    onChange={handleChange}
                    disabled={isConverted}
                  />
                </label>

                <label className="full-width">
                  Delivery notes
                  <textarea
                    name="deliveryNotes"
                    rows="3"
                    value={form.deliveryNotes}
                    onChange={handleChange}
                    disabled={isConverted}
                  />
                </label>

                <label>
                  Enquiry status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    disabled={isConverted}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
              </div>

              {!isConverted && (
                <div className="admin-enquiry-form-actions">
                  <button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              )}
            </form>

            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-enquiry-whatsapp"
              >
                Message customer on WhatsApp
              </a>
            )}
          </section>

          <section className="admin-enquiry-panel">
            <div className="admin-enquiry-panel-heading">
              <div>
                <h2>Requested items</h2>
                <p>
                  {enquiry.enquiry_type === 'cart'
                    ? 'Items submitted from the customer cart.'
                    : 'Product selected by the customer.'}
                </p>
              </div>
              <span className="admin-enquiry-item-count">
                {enquiry.items?.length || 0} items
              </span>
            </div>

            <div className="admin-enquiry-items">
              {(enquiry.items || []).map((item) => (
                <div className="admin-enquiry-item" key={item.id}>
                  <div className="admin-enquiry-item-info">
                    <strong>{item.product_name}</strong>
                    {item.variation_name && (
                      <span>{item.variation_name}</span>
                    )}
                    {getOptionsText(item.selected_options) && (
                      <small>{getOptionsText(item.selected_options)}</small>
                    )}
                    <small>Quantity: {item.quantity}</small>
                  </div>

                  <div className="admin-enquiry-item-price">
                    <strong>
                      {formatMoney(item.line_total, enquiry.currency)}
                    </strong>
                    <small>
                      {formatMoney(item.unit_price, enquiry.currency)} each
                    </small>
                  </div>
                </div>
              ))}
            </div>

            <div className="admin-enquiry-total">
              <span>Estimated total</span>
              <strong>
                {formatMoney(enquiry.estimated_total, enquiry.currency)}
              </strong>
            </div>
          </section>
        </main>

        <aside className="admin-enquiry-side-column">
          <section className="admin-enquiry-panel admin-enquiry-overview">
            <h2>Enquiry overview</h2>

            <div className="admin-enquiry-overview-row">
              <span>Enquiry type</span>
              <strong>
                {enquiry.enquiry_type === 'cart' ? 'Cart' : 'Direct product'}
              </strong>
            </div>

            <div className="admin-enquiry-overview-row">
              <span>Source</span>
              <strong>{enquiry.source || 'Website'}</strong>
            </div>

            <div className="admin-enquiry-overview-row">
              <span>Date received</span>
              <strong>{formatDate(enquiry.created_at)}</strong>
            </div>

            <div className="admin-enquiry-overview-row">
              <span>Last updated</span>
              <strong>{formatDate(enquiry.updated_at)}</strong>
            </div>
          </section>

          {canConvert && (
            <section className="admin-enquiry-panel admin-enquiry-convert-panel">
              <h2>Convert to order</h2>
              <p>
                Use this after the customer has agreed to proceed with the
                order on WhatsApp or another channel.
              </p>

              {!showConversion ? (
                <button
                  type="button"
                  className="admin-enquiry-convert-button"
                  onClick={() => setShowConversion(true)}
                >
                  Convert to order
                </button>
              ) : (
                <form onSubmit={handleConvert} className="admin-enquiry-convert-form">
                  <label>
                    Order confirmed through
                    <select
                      name="orderChannel"
                      value={conversion.orderChannel}
                      onChange={handleConversionChange}
                      required
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="website">Website</option>
                      <option value="instagram">Instagram</option>
                      <option value="x">X</option>
                      <option value="in_store">In store</option>
                    </select>
                  </label>

                  <label>
                    Initial payment received (₦)
                    <input
                      type="number"
                      name="paymentAmount"
                      min="0"
                      step="0.01"
                      value={conversion.paymentAmount}
                      onChange={handleConversionChange}
                      required
                    />
                  </label>

                  {Number(conversion.paymentAmount) > 0 && (
                    <>
                      <label>
                        Payment method
                        <select
                          name="paymentMethod"
                          value={conversion.paymentMethod}
                          onChange={handleConversionChange}
                          required
                        >
                          <option value="bank_transfer">Bank transfer</option>
                          <option value="cash">Cash</option>
                          <option value="pos">POS</option>
                          <option value="card">Card</option>
                          <option value="other">Other</option>
                        </select>
                      </label>

                      <label>
                        Payment reference
                        <input
                          name="paymentReference"
                          value={conversion.paymentReference}
                          onChange={handleConversionChange}
                        />
                      </label>

                      <label>
                        Payment date
                        <input
                          type="date"
                          name="paymentDate"
                          value={conversion.paymentDate}
                          onChange={handleConversionChange}
                        />
                      </label>

                      <label>
                        Payment notes
                        <textarea
                          name="paymentNotes"
                          rows="2"
                          value={conversion.paymentNotes}
                          onChange={handleConversionChange}
                        />
                      </label>
                    </>
                  )}

                  <p className="admin-enquiry-payment-hint">
                    You can convert the enquiry without recording a payment.
                    Any payment can be recorded later from the order.
                  </p>

                  <div className="admin-enquiry-convert-actions">
                    <button
                      type="submit"
                      disabled={converting}
                      className="admin-enquiry-convert-button"
                    >
                      {converting ? 'Converting...' : 'Confirm conversion'}
                    </button>

                    <button
                      type="button"
                      className="admin-enquiry-cancel-button"
                      onClick={() => setShowConversion(false)}
                      disabled={converting}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}