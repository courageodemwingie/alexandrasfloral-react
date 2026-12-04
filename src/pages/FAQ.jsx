
import { useState } from 'react'
import './FAQ.css'

const WHATSAPP_NUMBER = '2348133695329'

const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hello Alexandra's Floral! I need some assistance with an enquiry."
)}`

const faqCategories = [
  {
    title: 'Ordering & WhatsApp',
    questions: [
      {
        question: 'How do I place an order?',
        answer:
          'Visit the product you would like to order, select your preferred variation (if available), and click the WhatsApp button. This will prepare a message containing the product details and a link to the product, which you can send directly to our customer service team to proceed with your order.',
      },
      {
        question: 'How do I order multiple arrangements?',
        answer:
          'Browse our shop and add your preferred arrangements to your cart. Select your desired quantities and variations, then review your order summary. Click the Download button to save your order summary as an image, and send the downloaded image to us on WhatsApp.',
      },
      {
        question: 'What happens after I send my order on WhatsApp?',
        answer:
          'Our team will review your order, confirm the availability of your selected flowers and arrangements, and let you know the applicable delivery fee.',
      },
      {
        question: 'Can I change my order after sending it?',
        answer:
          'Please contact us as soon as possible if you need to make a change. Whether a change can be accommodated will depend on the status of your order.',
      },
    ],
  },
  {
    title: 'Products & Customisation',
    questions: [
      {
        question: 'Can I request a customised bouquet?',
        answer:
          'Yes, you can. Contact us on WhatsApp to discuss the arrangement you have in mind. You can also share inspiration photos to help us understand your preferred style and design.',
      },
      {
        question: 'What happens if a particular flower is unavailable?',
        answer:
          'Please contact us on WhatsApp to discuss available alternatives. Our team will help you explore other options.',
      },
      {
        question: 'Can I include a personalised message with my order?',
        answer:
          'Yes. You can include a personal message or short note with your order. Simply let our team know when placing your order.',
      },
    ],
  },
  {
    title: 'Payments',
    questions: [
      {
        question: 'What payment methods do you accept?',
        answer:
          'We accept bank transfers and cryptocurrency payments.',
      },
      {
        question: 'Can I pay with USDT?',
        answer:
          'Yes. We accept USDT payments worldwide through either the BEP20 or TRC20 network. You can choose whichever network you are comfortable using. Please let us know which network you intend to use so we can provide the correct wallet address.',
      },
      {
        question: 'Is MTN Mobile Money available?',
        answer:
          'Yes. MTN Mobile Money is available to customers in Ghana only. Contact us on WhatsApp for payment instructions.',
      },
      {
        question: 'How do I confirm that my payment has been received?',
        answer:
          'Send your payment receipt or transaction confirmation to us on WhatsApp so we can verify your payment.',
      },
    ],
  },
  {
    title: 'Delivery & Collection',
    questions: [
      {
        question: 'Where does Alexandra’s Floral deliver?',
        answer:
          'We currently operate in Ibadan, Lagos and Abuja.',
      },
      {
        question: 'How much does delivery cost?',
        answer:
          'Delivery charges depend on the delivery location. Send us your delivery address so we can confirm the applicable delivery fee.',
      },
      {
        question: 'Can I schedule a delivery for a particular date?',
        answer:
          'Yes, you can. Please share your preferred delivery date with us, and our team will help confirm availability.',
      },
      {
        question: 'How long does delivery take?',
        answer:
          'Delivery timelines depend on the order and destination. Our team will discuss the expected timeline with you when you make your enquiry.',
      },
      {
        question: 'Can I send flowers to someone as a surprise?',
        answer:
          'Yes, you can make an order for someone else. Share the recipient and delivery details with our team on WhatsApp. If we need to contact the recipient directly to confirm or obtain their delivery address, any personal information they provide will remain confidential and will not be shared with the sender.',
      },
    ],
  },
  {
    title: 'Weddings & Special Occasions',
    questions: [
      {
        question: 'Do you provide bridal bouquets?',
        answer:
          'Yes. Alexandra’s Floral offers bridal bouquet arrangements. Visit our Bridal Lookbook for inspiration and contact us to discuss your arrangement.',
      },
      {
        question: 'Can I order flowers for weddings and events?',
        answer:
          'Yes, you can. Contact us to discuss the flowers and arrangements you need for your wedding or special event.',
      },
      {
        question: 'Can I request customised wedding flowers?',
        answer:
          'Yes. Tell us about your wedding, preferred floral style and requirements on WhatsApp so our team can discuss your enquiry with you.',
      },
      {
        question: 'How far in advance should I book wedding flowers?',
        answer:
          'We recommend contacting us as early as possible to discuss your wedding date and floral requirements. Our team can advise on availability.',
      },
    ],
  },
]

function ExternalArrow() {
  return (
    <svg
      className="faq-contact-arrow"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 15L15 5M6 5H15V14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FAQ() {
  const [openCategory, setOpenCategory] = useState(null)

  const toggleCategory = (index) => {
    setOpenCategory((current) =>
      current === index ? null : index
    )
  }

  return (
    <main className="faq-page">
      {/* INTRODUCTION */}
      <section className="faq-hero">
        <h1>Frequently Asked Questions</h1>
        <p>
          Find answers about ordering, our flowers, payments and delivery.
        </p>
      </section>

      <div className="faq-content">
        {/* FAQ ACCORDION */}
        <section className="faq-questions-section">
          <div className="faq-section-heading">
            <span className="faq-eyebrow">GOOD TO KNOW</span>
            <h2>Frequently asked questions</h2>
            <p>
              Browse the categories below to find the information you need.
            </p>
          </div>

          <div className="faq-accordion">
            {faqCategories.map((category, index) => {
              const isOpen = openCategory === index
              const panelId = `faq-panel-${index}`

              return (
                <div
                  className={`faq-category ${isOpen ? 'is-open' : ''}`}
                  key={category.title}
                >
                  <button
                    type="button"
                    className="faq-category-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleCategory(index)}
                  >
                    <span>{category.title}</span>

                    <span
                      className="faq-toggle-icon"
                      aria-hidden="true"
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  <div
                    className="faq-category-panel"
                    id={panelId}
                    aria-hidden={!isOpen}
                  >
                    <div className="faq-category-inner">
                      {category.questions.map((item) => (
                        <article
                          className="faq-question"
                          key={item.question}
                        >
                          <h3>{item.question}</h3>
                          <p>{item.answer}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* CONTACT SUPPORT */}
        <section className="faq-contact-section">
          <div>
            <span className="faq-eyebrow">
              WE'RE HAPPY TO HELP
            </span>

            <h2>Still have a question?</h2>

            <p>
              Can't find the answer you're looking for?
              Send us a message and our team will be happy to assist.
            </p>
          </div>

          <a
            href={whatsappLink}
            className="faq-contact-button"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg
              className="faq-whatsapp-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M20 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.4A8.4 8.4 0 1 1 20 11.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 8.5c.4 2.4 2.6 4.6 5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>

            <span>Chat with us on WhatsApp</span>

            <ExternalArrow />
          </a>

          <a
            href="mailto:info@alexandrasfloral.com"
            className="faq-email-link"
          >
            <span>Prefer email?</span>
            <strong>info@alexandrasfloral.com</strong>
            <ExternalArrow />
          </a>
        </section>
      </div>
    </main>
  )
}

export default FAQ
