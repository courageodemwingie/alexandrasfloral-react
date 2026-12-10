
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
    name: 'The Exotic Rose Collection',
    description:
      'A beautiful selection of exotic imported roses with their lush petals and distinctive charm.',
    image: bridal1,
  },
  {
    name: 'Ranunculus in Bloom',
    description:
      'Layered ranunculus blooms bring depth, texture and a beautiful interplay of colours to this arrangement.',
    image: bridal2,
  },
  {
    name: 'The Chrysanthemum Edit',
    description:
      'A vibrant arrangement of chrysanthemums, roses, limonium, & veronica.',
    image: bridal3,
  },
]

const brides = [
  {
    name: 'Brides of Alexandra',
    image: bride1,
    position: 'center 35%',
    alt: 'Bride holding her wedding bouquet in an elegant lace gown',
  },
  {
    name: 'Brides of Alexandra',
    image: bride2,
    position: 'center 30%',
    alt: 'Bride holding a pink floral bouquet in her wedding dress',
  },
  {
    name: 'Brides of Alexandra',
    image: bride3,
    position: 'center 35%',
    alt: 'Bride holding a colourful wedding bouquet',
  },
]

function ArrowIcon() {
  return (
    <svg
      className="bridal-arrow-icon"
      aria-hidden="true"
      viewBox="0 0 20 20"
      width="17"
      height="17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5 15L15 5M6 5H15V14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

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
            Let's Talk About Your Wedding
            <ArrowIcon />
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
          <p className="bridal-eyebrow">REAL BRIDES. REAL MOMENTS.</p>
          <h2>Brides of Alexandra</h2>
          <p className="bridal-brides-intro">
            Every bride has a vision for her special day. We love being
            part of those moments, creating floral details that feel
            personal, beautiful and true to her story.
          </p>
        </div>

        <div className="bridal-brides-grid">
          {brides.map((bride, index) => (
            <button
              type="button"
              className={`bridal-bride-card bridal-bride-card-${index + 1}`}
              key={index}
              onClick={() => setSelectedImage(bride)}
              aria-label={`View bridal photograph ${index + 1}`}
            >
              <div className="bridal-bride-image">
                <img
                  src={bride.image}
                  alt={bride.alt}
                  style={{ objectPosition: bride.position }}
                />
              </div>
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
          Enquire on WhatsApp
          <ArrowIcon />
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
              alt={selectedImage.alt || selectedImage.name}
            />

            <p>{selectedImage.name}</p>
          </div>
        </div>
      )}

    </main>
  )
}

export default BridalLookbook
