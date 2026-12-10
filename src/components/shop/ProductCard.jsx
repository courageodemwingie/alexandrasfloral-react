
import { Link, useLocation } from 'react-router-dom'
import { getProductImageUrl } from '../../services/api.js'
import './ProductCard.css'

function ProductCard({ product, badgeLabel }) {
  const location = useLocation()

  const variations = product.variations || []
  const firstVariation = variations[0]
  const hasVariablePricing = product.has_variable_pricing === true

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(Number(price) || 0)

  const basePrice =
    product.base_price !== null &&
    product.base_price !== undefined &&
    product.base_price !== ''
      ? Number(product.base_price)
      : null

  const hasBasePrice =
    basePrice !== null &&
    Number.isFinite(basePrice) &&
    basePrice > 0

  const variationPrices = hasVariablePricing
    ? variations
        .map((variation) => Number(variation.price))
        .filter((price) => Number.isFinite(price) && price > 0)
    : []

  let priceDisplay = 'Price on request'

  if (hasBasePrice) {
    priceDisplay = formatPrice(basePrice)
  } else if (variationPrices.length > 0) {
    const lowestPrice = Math.min(...variationPrices)
    priceDisplay = `From ${formatPrice(lowestPrice)}`
  }

  const mainImageKey =
    product.main_image_key || firstVariation?.image_key

  const mainImageUrl = getProductImageUrl(mainImageKey)

  function trackProductSelection() {
    if (typeof window.gtag !== 'function') return

    const item = {
      item_id: String(product.id),
      item_name: product.name,
      item_category: product.category_name || undefined,
      price: hasBasePrice ? basePrice : undefined,
      quantity: 1,
    }

    const itemListName = location.pathname.startsWith('/shop/')
      ? 'Category collection'
      : 'All products'

    window.gtag('event', 'select_item', {
      item_list_name: itemListName,
      items: [item],
    })
  }

  return (
    <article className="product-card">
      <Link
        to={`/product/${product.slug}`}
        className="product-card-image"
        onClick={trackProductSelection}
      >
        {mainImageUrl ? (
          <img
            src={mainImageUrl}
            alt={product.name}
            loading="lazy"
          />
        ) : (
          <div className="product-image-placeholder">
            <span>✿</span>
          </div>
        )}

        {badgeLabel ? (
          <span className="product-featured-label product-top-pick-label">
            <span className="product-top-pick-icon" aria-hidden="true">
              ✿
            </span>
            <span>{badgeLabel}</span>
          </span>
        ) : product.featured ? (
          <span className="product-featured-label">
            Featured
          </span>
        ) : null}
      </Link>

      <div className="product-card-info">
        <div>
          <h3>
            <Link
              to={`/product/${product.slug}`}
              onClick={trackProductSelection}
            >
              {product.name}
            </Link>
          </h3>

          <p className="product-card-price">
            {priceDisplay}
          </p>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="product-variation-toggle"
          onClick={trackProductSelection}
        >
          Explore options <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
