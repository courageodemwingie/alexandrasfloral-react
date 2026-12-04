
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAdminOrders,
  getAdminProducts,
  getAdminAnalytics,
} from '../../services/api.js'
import './AdminDashboard.css'

const formatCurrency = (amount) =>
  `₦${Number(amount || 0).toLocaleString('en-NG')}`

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-NG')

const formatStatus = (status) =>
  status ? String(status).replaceAll('_', ' ') : '—'

const formatDate = (value) => {
  if (!value) return '—'

  return new Date(value).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const todayString = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  )

  return `${values.year}-${values.month}-${values.day}`
}

const monthStartString = () => `${todayString().slice(0, 7)}-01`

function MetricCard({ label, value, note, className = '' }) {
  return (
    <article className={`admin-simple-metric ${className}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </article>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    published: 0,
  })

  const [analytics, setAnalytics] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])

  const [startDate, setStartDate] = useState(monthStartString())
  const [endDate, setEndDate] = useState(todayString())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadDashboard(range = {}) {
    setLoading(true)
    setError('')

    try {
      const [products, published, orders, dashboardAnalytics] =
        await Promise.all([
          getAdminProducts({ limit: 1 }),
          getAdminProducts({ status: 'published', limit: 1 }),
          getAdminOrders({ limit: 5 }),
          getAdminAnalytics(range),
        ])

      if (!dashboardAnalytics?.success) {
        throw new Error(
          dashboardAnalytics?.message || 'Unable to load dashboard analytics.',
        )
      }

      setStats({
        products: products.pagination?.total ?? 0,
        published: published.pagination?.total ?? 0,
      })

      setRecentOrders(orders.orders || [])
      setAnalytics(dashboardAnalytics)
    } catch (err) {
      setError(err.message || 'Unable to load dashboard information.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard({
      startDate: monthStartString(),
      endDate: todayString(),
    })
  }, [])


const getGreeting = () => {
  const hour = Number(
    new Intl.DateTimeFormat('en-NG', {
      hour: '2-digit',
      hourCycle: 'h23',
      timeZone: 'Africa/Lagos',
    }).format(new Date())
  );

  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

  function handleDateFilter(event) {
    event.preventDefault()

    if (!startDate || !endDate) {
      setError('Please select both dates.')
      return
    }

    if (startDate > endDate) {
      setError('The start date cannot be later than the end date.')
      return
    }

    loadDashboard({ startDate, endDate })
  }

  const revenue = analytics?.revenue || {}
  const orders = analytics?.orders || {}
  const enquiries = analytics?.enquiries || {}

  const revenueTrend = analytics?.trends?.revenue || []
  const products = analytics?.products || []
  const enquiryStatuses = enquiries.statuses || []

  const newEnquiries = enquiryStatuses.find(
    (item) => item.status === 'new',
  )?.enquiries || 0

  const maximumRevenue = Math.max(
    ...revenueTrend.map((item) => Number(item.net_revenue || 0)),
    1,
  )

  return (
    <div className="admin-dashboard admin-dashboard-simple">
      <header className="admin-page-heading">
        <div>
          <span className="admin-section-eyebrow">
           ADMIN
          </span>
          <h1>{getGreeting()}!</h1>
          <p>Here's how your business is doing today.</p>
        </div>
      </header>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          {error}
        </div>
      )}

      <section className="admin-dashboard-period">
        <div>
          <h2>Business overview</h2>
          <p>Your business performance for the selected period.</p>
        </div>

        <form onSubmit={handleDateFilter}>
          <label>
            <span>From</span>
            <input
              type="date"
              value={startDate}
              max={endDate || todayString()}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label>
            <span>To</span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              max={todayString()}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : 'Apply'}
          </button>
        </form>
      </section>

      <section className="admin-simple-metrics">
        <MetricCard
          label="Money received"
          value={loading ? '—' : formatCurrency(revenue.net_revenue)}
          note="Payments received, less refunds"
          className="metric-burgundy"
        />

        <MetricCard
          label="Total orders"
          value={loading ? '—' : formatNumber(orders.total_orders)}
          note="Orders in this period"
          className="metric-green"
        />

        <MetricCard
          label="New enquiries"
          value={loading ? '—' : formatNumber(newEnquiries)}
          note={`${formatNumber(enquiries.total_enquiries)} enquiries in total`}
          className="metric-gold"
        />

        <MetricCard
          label="Products"
          value={loading ? '—' : formatNumber(stats.products)}
          note={`${formatNumber(stats.published)} published online`}
          className="metric-lilac"
        />
      </section>

      <section className="admin-dashboard-main-grid">
        <section className="admin-dashboard-panel simple-revenue-panel">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Money received</h2>
              <p>How much money came into the business each day.</p>
            </div>
          </div>

          {loading ? (
            <p className="admin-empty-state">Loading payments...</p>
          ) : revenueTrend.length === 0 ? (
            <div className="admin-analytics-empty">
              <strong>No payments recorded for this period.</strong>
              <p>Payments will appear here once they are recorded.</p>
            </div>
          ) : (
            <div className="admin-simple-chart">
              <div className="admin-simple-chart-axis">
                <span>{formatCurrency(maximumRevenue)}</span>
                <span>{formatCurrency(maximumRevenue / 2)}</span>
                <span>₦0</span>
              </div>

              <div className="admin-simple-chart-bars">
                {revenueTrend.map((item, index) => {
                  const amount = Number(item.net_revenue || 0)
                  const height = amount > 0
                    ? Math.max((amount / maximumRevenue) * 100, 4)
                    : 0

                  return (
                    <div
                      className="admin-simple-chart-column"
                      key={`${item.date}-${index}`}
                    >
                      <strong>{formatCurrency(amount)}</strong>
                      <div className="admin-simple-chart-track">
                        <span style={{ height: `${height}%` }} />
                      </div>
                      <small>{formatDate(item.date)}</small>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>

        <section className="admin-dashboard-panel simple-attention-panel">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Needs your attention</h2>
              <p>Things that may need follow-up.</p>
            </div>
          </div>

          <Link
            to="/admin/orders"
            className="admin-attention-item"
          >
            <span className="admin-attention-icon">□</span>
            <span className="admin-attention-copy">
              <strong>
                {loading ? '—' : formatNumber(orders.active_orders)} active orders
              </strong>
              <small>Orders still being processed</small>
            </span>
            <span className="admin-attention-arrow">→</span>
          </Link>

          <Link
            to="/admin/enquiries"
            className="admin-attention-item"
          >
            <span className="admin-attention-icon">○</span>
            <span className="admin-attention-copy">
              <strong>
                {loading ? '—' : formatNumber(newEnquiries)} new enquiries
              </strong>
              <small>Customers waiting for a response</small>
            </span>
            <span className="admin-attention-arrow">→</span>
          </Link>

          <div className="admin-attention-footer">
            <Link to="/admin/orders">Manage orders</Link>
            <Link to="/admin/enquiries">View enquiries</Link>
          </div>
        </section>
      </section>

      <section className="admin-dashboard-main-grid admin-dashboard-summary-grid">
        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Order status</h2>
              <p>What is happening with your orders?</p>
            </div>
            <Link to="/admin/orders">View all</Link>
          </div>

          <div className="admin-simple-status-list">
            <div>
              <span>Active orders</span>
              <strong>{loading ? '—' : formatNumber(orders.active_orders)}</strong>
            </div>
            <div>
              <span>Completed orders</span>
              <strong>{loading ? '—' : formatNumber(orders.completed_orders)}</strong>
            </div>
            <div>
              <span>Cancelled orders</span>
              <strong>{loading ? '—' : formatNumber(orders.cancelled_orders)}</strong>
            </div>
          </div>
        </section>

        <section className="admin-dashboard-panel">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Best-selling products</h2>
              <p>Products customers have ordered most.</p>
            </div>
            <Link to="/admin/products">View products</Link>
          </div>

          {loading ? (
            <p className="admin-empty-state">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="admin-empty-state">
              No product sales recorded for this period.
            </p>
          ) : (
            <div className="admin-simple-product-list">
              {products.slice(0, 5).map((product, index) => (
                <div key={`${product.product_name}-${index}`}>
                  <span>{product.product_name}</span>
                  <strong>
                    {formatNumber(product.units_sold)} sold
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </section>

      <section className="admin-dashboard-panel simple-recent-orders">
        <div className="admin-dashboard-section-heading">
          <div>
            <h2>Recent orders</h2>
            <p>Your latest customer orders.</p>
          </div>
          <Link to="/admin/orders">View all orders →</Link>
        </div>

        {loading ? (
          <p className="admin-empty-state">Loading orders...</p>
        ) : recentOrders.length === 0 ? (
          <div className="admin-empty-state">
            <strong>No orders yet</strong>
            <p>New customer orders will appear here.</p>
          </div>
        ) : (
          <div className="admin-dashboard-table-wrapper">
            <table className="admin-dashboard-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.order_number}</strong></td>
                    <td>{order.customer_name || order.whatsapp_number || '—'}</td>
                    <td>{order.delivery_city || '—'}</td>
                    <td>
                      <span className="admin-order-status">
                        {formatStatus(order.status)}
                      </span>
                    </td>
                    <td>{formatCurrency(order.total_amount)}</td>
                    <td>{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
