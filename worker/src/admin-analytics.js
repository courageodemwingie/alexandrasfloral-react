const BUSINESS_TIME_ZONE = 'Africa/Lagos'

function businessDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  return Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  )
}

function formatDate({ year, month, day }) {
  return `${year}-${month}-${day}`
}

function defaultDateRange() {
  const today = businessDateParts()

  return {
    startDate: `${today.year}-${today.month}-01`,
    endDate: formatDate(today),
  }
}

function isValidDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

function getDateRange(url) {
  const defaults = defaultDateRange()

  const startDate =
    url.searchParams.get('startDate') || defaults.startDate

  const endDate =
    url.searchParams.get('endDate') || defaults.endDate

  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    return {
      error: 'Dates must be valid and use the YYYY-MM-DD format.',
    }
  }

  if (startDate > endDate) {
    return {
      error: 'startDate cannot be later than endDate.',
    }
  }

  return { startDate, endDate }
}

function rows(result) {
  return result?.rows ?? []
}

function number(value) {
  const parsed = Number(value ?? 0)

  return Number.isFinite(parsed) ? parsed : 0
}

function numericRow(row, fields) {
  const output = { ...row }

  for (const field of fields) {
    output[field] = number(output[field])
  }

  return output
}

/**
 * Returns admin dashboard analytics for the selected business-date range.
 *
 * Revenue is based only on recorded payments, less recorded refunds.
 * Orders, products and enquiries are grouped by their creation date.
 */
export async function getAdminAnalytics(client, url) {
  const filters = getDateRange(url)

  if (filters.error) {
    return {
      success: false,
      message: filters.error,
      status: 400,
    }
  }

  const { startDate, endDate } = filters
  const params = [startDate, endDate]

  const [
    revenueResult,
    orderSummaryResult,
    orderTrendResult,
    revenueTrendResult,
    productResult,
    categoryResult,
    enquirySummaryResult,
    enquiryStatusResult,
    enquirySourceResult,
    customerSummaryResult,
    cityResult,
    channelResult,
  ] = await Promise.all([
    // Revenue: recorded payments minus recorded refunds.
    client.query(
      `WITH payment_totals AS (
         SELECT
           COALESCE(SUM(amount), 0) AS gross_payments,
           COUNT(*)::int AS payment_count
         FROM order_payments
         WHERE (payment_date AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date
       ),
       refund_totals AS (
         SELECT
           COALESCE(SUM(amount), 0) AS refunds,
           COUNT(*)::int AS refund_count
         FROM order_refunds
         WHERE (refund_date AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date
       )
       SELECT
         gross_payments,
         refunds,
         gross_payments - refunds AS net_revenue,
         payment_count,
         refund_count
       FROM payment_totals
       CROSS JOIN refund_totals`,
      params,
    ),

    // Order summary and outstanding balances.
    client.query(
      `WITH selected_orders AS (
         SELECT
           o.*,
           COALESCE(p.paid_amount, 0) AS paid_amount
         FROM orders o
         LEFT JOIN (
           SELECT
             order_id,
             SUM(amount) AS paid_amount
           FROM order_payments
           GROUP BY order_id
         ) p ON p.order_id = o.id
         WHERE (o.created_at AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date
       )
       SELECT
         COUNT(*)::int AS total_orders,

         COUNT(*) FILTER (
           WHERE status = 'completed'
         )::int AS completed_orders,

         COUNT(*) FILTER (
           WHERE status = 'cancelled'
         )::int AS cancelled_orders,

         COUNT(*) FILTER (
           WHERE status NOT IN ('cancelled')
         )::int AS active_orders,

         COALESCE(
           SUM(total_amount) FILTER (
             WHERE status <> 'cancelled'
           ),
           0
         ) AS order_value,

         COALESCE(
           AVG(total_amount) FILTER (
             WHERE status <> 'cancelled'
           ),
           0
         ) AS average_order_value,

         COALESCE(
           SUM(
             GREATEST(total_amount - paid_amount, 0)
           ) FILTER (
             WHERE status <> 'cancelled'
               AND payment_status IS DISTINCT FROM 'refunded'
           ),
           0
         ) AS outstanding_balance

       FROM selected_orders`,
      params,
    ),

    // Order trends.
    client.query(
      `SELECT
         (o.created_at AT TIME ZONE 'Africa/Lagos')::date AS date,

         COUNT(*)::int AS orders,

         COUNT(*) FILTER (
           WHERE o.status = 'completed'
         )::int AS completed_orders,

         COUNT(*) FILTER (
           WHERE o.status = 'cancelled'
         )::int AS cancelled_orders

       FROM orders o

       WHERE (o.created_at AT TIME ZONE 'Africa/Lagos')::date
         BETWEEN $1::date AND $2::date

       GROUP BY 1
       ORDER BY 1`,
      params,
    ),

    // Daily revenue trends.
    client.query(
      `WITH daily_payments AS (
         SELECT
           (payment_date AT TIME ZONE 'Africa/Lagos')::date AS date,
           SUM(amount) AS amount
         FROM order_payments
         WHERE (payment_date AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date
         GROUP BY 1
       ),
       daily_refunds AS (
         SELECT
           (refund_date AT TIME ZONE 'Africa/Lagos')::date AS date,
           SUM(amount) AS amount
         FROM order_refunds
         WHERE (refund_date AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date
         GROUP BY 1
       ),
       calendar AS (
         SELECT
           generate_series(
             $1::date,
             $2::date,
             INTERVAL '1 day'
           )::date AS date
       )
       SELECT
         calendar.date,

         COALESCE(
           daily_payments.amount,
           0
         ) AS payments_received,

         COALESCE(
           daily_refunds.amount,
           0
         ) AS refunds,

         COALESCE(
           daily_payments.amount,
           0
         ) - COALESCE(
           daily_refunds.amount,
           0
         ) AS net_revenue

       FROM calendar

       LEFT JOIN daily_payments USING (date)
       LEFT JOIN daily_refunds USING (date)

       ORDER BY calendar.date`,
      params,
    ),

    // Top-selling products.
    client.query(
      `SELECT
         COALESCE(
           oi.product_name,
           'Unnamed product'
         ) AS product_name,

         COALESCE(
           oi.variation_name,
           ''
         ) AS variation_name,

         SUM(oi.quantity)::int AS units_sold,

         COUNT(
           DISTINCT oi.order_id
         )::int AS orders,

         COALESCE(
           SUM(oi.line_total),
           0
         ) AS order_item_value

       FROM order_items oi

       JOIN orders o
         ON o.id = oi.order_id

       WHERE o.status <> 'cancelled'
         AND (o.created_at AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date

       GROUP BY 1, 2

       ORDER BY
         units_sold DESC,
         order_item_value DESC

       LIMIT 10`,
      params,
    ),

    // Category performance.
    client.query(
      `SELECT
         COALESCE(
           c.name,
           'Unavailable category'
         ) AS category_name,

         SUM(oi.quantity)::int AS units_sold,

         COUNT(
           DISTINCT oi.order_id
         )::int AS orders,

         COALESCE(
           SUM(oi.line_total),
           0
         ) AS order_item_value

       FROM order_items oi

       JOIN orders o
         ON o.id = oi.order_id

       LEFT JOIN products p
         ON p.id = oi.product_id

       LEFT JOIN categories c
         ON c.id = p.category_id

       WHERE o.status <> 'cancelled'
         AND (o.created_at AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date

       GROUP BY 1

       ORDER BY
         units_sold DESC,
         order_item_value DESC`,
      params,
    ),

    // Enquiry summary and conversion rate.
    client.query(
      `SELECT
         COUNT(*)::int AS total_enquiries,

         COUNT(*) FILTER (
           WHERE status = 'converted'
         )::int AS converted_enquiries,

         COUNT(*) FILTER (
           WHERE status = 'new'
         )::int AS new_enquiries,

         COUNT(*) FILTER (
           WHERE status = 'contacted'
         )::int AS contacted_enquiries,

         COUNT(*) FILTER (
           WHERE status = 'closed'
         )::int AS closed_enquiries,

         CASE
           WHEN COUNT(*) = 0 THEN 0
           ELSE ROUND(
             100.0 *
             COUNT(*) FILTER (
               WHERE status = 'converted'
             ) / COUNT(*),
             2
           )
         END AS conversion_rate

       FROM enquiries

       WHERE (created_at AT TIME ZONE 'Africa/Lagos')::date
         BETWEEN $1::date AND $2::date`,
      params,
    ),

    // Enquiry status breakdown.
    client.query(
      `SELECT
         status,
         COUNT(*)::int AS enquiries

       FROM enquiries

       WHERE (created_at AT TIME ZONE 'Africa/Lagos')::date
         BETWEEN $1::date AND $2::date

       GROUP BY status
       ORDER BY enquiries DESC`,
      params,
    ),

    // Enquiry source breakdown.
    client.query(
      `SELECT
         COALESCE(source, 'Unknown') AS source,

         COUNT(*)::int AS enquiries,

         COUNT(*) FILTER (
           WHERE status = 'converted'
         )::int AS converted_enquiries

       FROM enquiries

       WHERE (created_at AT TIME ZONE 'Africa/Lagos')::date
         BETWEEN $1::date AND $2::date

       GROUP BY 1
       ORDER BY enquiries DESC`,
      params,
    ),

    // Repeat customer activity.
    client.query(
      `WITH customer_orders AS (
         SELECT
           customer_id,
           COUNT(*)::int AS order_count

         FROM orders

         WHERE status <> 'cancelled'
           AND customer_id IS NOT NULL
           AND (created_at AT TIME ZONE 'Africa/Lagos')::date
             BETWEEN $1::date AND $2::date

         GROUP BY customer_id
       )
       SELECT
         COUNT(*)::int AS customers_with_orders,

         COUNT(*) FILTER (
           WHERE order_count > 1
         )::int AS repeat_customers,

         COALESCE(
           SUM(order_count),
           0
         )::int AS orders_from_these_customers

       FROM customer_orders`,
      params,
    ),

    // Order breakdown by delivery city.
    client.query(
      `SELECT
         COALESCE(
           delivery_city,
           'Not specified'
         ) AS city,

         COUNT(*)::int AS orders,

         COUNT(*) FILTER (
           WHERE status = 'completed'
         )::int AS completed_orders

       FROM orders

       WHERE status <> 'cancelled'
         AND (created_at AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date

       GROUP BY 1
       ORDER BY orders DESC`,
      params,
    ),

    // Order channel breakdown.
    client.query(
      `SELECT
         COALESCE(
           order_channel,
           'Not recorded'
         ) AS order_channel,

         COUNT(*)::int AS orders

       FROM orders

       WHERE status <> 'cancelled'
         AND (created_at AT TIME ZONE 'Africa/Lagos')::date
           BETWEEN $1::date AND $2::date

       GROUP BY 1
       ORDER BY orders DESC`,
      params,
    ),
  ])

  const revenue = numericRow(
    rows(revenueResult)[0] ?? {},
    [
      'gross_payments',
      'refunds',
      'net_revenue',
      'payment_count',
      'refund_count',
    ],
  )

  const orders = numericRow(
    rows(orderSummaryResult)[0] ?? {},
    [
      'total_orders',
      'completed_orders',
      'cancelled_orders',
      'active_orders',
      'order_value',
      'average_order_value',
      'outstanding_balance',
    ],
  )

  const enquiries = numericRow(
    rows(enquirySummaryResult)[0] ?? {},
    [
      'total_enquiries',
      'converted_enquiries',
      'new_enquiries',
      'contacted_enquiries',
      'closed_enquiries',
      'conversion_rate',
    ],
  )

  const customers = numericRow(
    rows(customerSummaryResult)[0] ?? {},
    [
      'customers_with_orders',
      'repeat_customers',
      'orders_from_these_customers',
    ],
  )

  return {
    success: true,

    filters: {
      startDate,
      endDate,
      timeZone: BUSINESS_TIME_ZONE,
    },

    revenue,

    orders,

    trends: {
      orders: rows(orderTrendResult).map((row) =>
        numericRow(row, [
          'orders',
          'completed_orders',
          'cancelled_orders',
        ]),
      ),

      revenue: rows(revenueTrendResult).map((row) =>
        numericRow(row, [
          'payments_received',
          'refunds',
          'net_revenue',
        ]),
      ),
    },

    products: rows(productResult).map((row) =>
      numericRow(row, [
        'units_sold',
        'orders',
        'order_item_value',
      ]),
    ),

    categories: rows(categoryResult).map((row) =>
      numericRow(row, [
        'units_sold',
        'orders',
        'order_item_value',
      ]),
    ),

    enquiries: {
      ...enquiries,

      statuses: rows(enquiryStatusResult).map((row) =>
        numericRow(row, ['enquiries']),
      ),

      sources: rows(enquirySourceResult).map((row) =>
        numericRow(row, [
          'enquiries',
          'converted_enquiries',
        ]),
      ),
    },

    customers: {
      ...customers,

      byCity: rows(cityResult).map((row) =>
        numericRow(row, [
          'orders',
          'completed_orders',
        ]),
      ),
    },

    orderChannels: rows(channelResult).map((row) =>
      numericRow(row, ['orders']),
    ),

    definitions: {
      revenue:
        'Recorded payments received during the selected dates, less refunds recorded during those dates.',

      orderValue:
        'Value of non-cancelled orders created during the selected dates; this is not cash received.',

      productValue:
        'Order-item value on non-cancelled orders created during the selected dates; this is not cash received.',

      enquiryConversionRate:
        'Converted enquiries divided by all enquiries created during the selected dates.',

      repeatCustomers:
        'Customers with more than one non-cancelled order created during the selected dates.',
    },
  }
}