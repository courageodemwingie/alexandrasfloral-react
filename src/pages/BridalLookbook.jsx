
import { useState } from 'react'
import './BridalLookbook.css'

import bridalHero from '../assets/bridal-hero.webp'
import bridal1 from '../assets/bridal 1.webp'
import bridal2 from '../assets/bridal 2.webp'
import bridal3 from '../assets/bridal 3.webp'
import bride1 from '../assets/bride 1.webp'
import bride2 from '../assets/bride 2.webp'
import bride3 from '../assets/bride 3.webp'

const WHATSAPP_NUMBER = '2348133695329'

const bouquets = [
  {
    name: 'The Blush Collection',
    description: 'Soft pinks, delicate whites and romantic details.',
    image: bridal1,
  },
  {
    name: 'The Classic Romance',
    description: 'A beautiful blend of red roses and soft florals.',
    image: bridal2,
  },
  {
    name: 'The Pink Garden',
    description: 'An expressive arrangement in beautiful shades of pink.',
    image: bridal3,
  },
]

const brides = [
  {
    name: 'A Moment in Bloom',
    image: bride1,
    position: 'center 35%',
  },
  {
    name: 'The Romance of Pink',
    image: bride2,
    position: 'center 30%',
  },
  {
    name: 'A Colourful Beginning',
    image: bride3,
    position: 'center 35%',
  },
]

function BridalLookbook() {
  const [selectedImage, setSelectedImage] = useState(null)

  const enquiryMessage = encodeURIComponent(
    "Hello Alexandra's Floral! I'd like to make an enquiry about bridal and wedding flowers."
  )

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${enquiryMessage}`

  return (
    <main className="bridal-lookbook-page">

      {/* HERO */}
      <section className="bridal-hero">
        <div className="bridal-hero-content">
          <h1>
            Flowers for
            <br />
            the beginning
            <br />
            of <em>forever.</em>
          </h1>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bridal-primary-button"
          >
            Let's Talk About Your Wedding <span>↗</span>
          </a>
        </div>

        <div className="bridal-hero-image">
          <img
            src={bridalHero}
            alt="Bride in an elegant lace wedding gown holding a white bridal bouquet"
          />
        </div>
      </section>

      {/* BOUQUET COLLECTION */}
      <section className="bridal-section bridal-bouquets">
        <div className="bridal-section-heading">
          <h2>The Bridal Bouquet Collection</h2>
        </div>

        <div className="bridal-bouquet-grid">
          {bouquets.map((bouquet) => (
            <button
              type="button"
              className="bridal-bouquet-card"
              key={bouquet.name}
              onClick={() => setSelectedImage(bouquet)}
              aria-label={`View ${bouquet.name}`}
            >
              <div className="bridal-card-image">
                <img src={bouquet.image} alt={bouquet.name} />
              </div>

              <div className="bridal-card-caption">
                <h3>{bouquet.name}</h3>
                <p>{bouquet.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* BRIDES OF ALEXANDRA */}
      <section className="bridal-brides-section">
        <div className="bridal-section-heading">
          <p className="bridal-eyebrow">THE PEOPLE BEHIND THE MOMENTS</p>
          <h2>Brides of Alexandra</h2>
        </div>

        <div className="bridal-brides-grid">
          {brides.map((bride, index) => (
            <button
              type="button"
              className={`bridal-bride-card bridal-bride-card-${index + 1}`}
              key={bride.name}
              onClick={() => setSelectedImage(bride)}
              aria-label={`View ${bride.name}`}
            >
              <div className="bridal-bride-image">
                <img
                  src={bride.image}
                  alt="Bride holding a bouquet by Alexandra's Floral"
                  style={{ objectPosition: bride.position }}
                />
              </div>

              <span className="bridal-bride-caption">
                {bride.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* FINAL ENQUIRY */}
      <section className="bridal-enquiry">
        <p className="bridal-eyebrow">
          YOUR DAY. YOUR FLOWERS. YOUR STORY.
        </p>

        <h2>
          Let's make it
          <br />
          <em>beautiful.</em>
        </h2>

        <p>
          Tell us about your wedding plans, your date and the flowers
          you've been dreaming of. We'd love to hear from you.
        </p>

        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="bridal-enquiry-button"
        >
          Enquire on WhatsApp <span>↗</span>
        </a>
      </section>

      {/* IMAGE PREVIEW */}
      {selectedImage && (
        <div
          className="bridal-image-modal"
          onClick={() => setSelectedImage(null)}
          role="presentation"
        >
          <div
            className="bridal-image-modal-content"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.name}
          >
            <button
              type="button"
              className="bridal-modal-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image preview"
            >
              ×
            </button>

            <img
              src={selectedImage.image}
              alt={selectedImage.name}
            />

            <p>{selectedImage.name}</p>
          </div>
        </div>
      )}

    </main>
  )
}

export default BridalLookbook
