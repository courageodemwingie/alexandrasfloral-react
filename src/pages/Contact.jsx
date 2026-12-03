
import './Contact.css'

const phoneNumbers = [
  {
    display: '+234 813 369 5329',
    link: '+2348133695329',
  },
  {
    display: '+234 913 350 2119',
    link: '+2349133502119',
  },
]

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3.5 10 3l2 4.5-2.2 1.8a15 15 0 0 0 4.9 4.9l1.8-2.2 4.5 2-.5 3c-.2 1.1-1.2 1.9-2.3 1.9C10 18.9 5.1 14 5.1 5.8 5.1 4.7 5.9 3.7 7 3.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="m4 6 8 7 8-7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Contact() {
  return (
    <main className="contact-page">

      {/* HERO */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-eyebrow">GET IN TOUCH</span>

          <h1>We’d love to hear from you.</h1>

          <p>
            Whether you have a question, need assistance
            with your order, or just want to say hello —
            we’re here for you.
          </p>
        </div>

        <div className="contact-hero-image" aria-hidden="true" />
      </section>

      {/* CONTACT OPTIONS */}
      <section className="contact-options">

        {/* PHONE */}
        <article className="contact-card">
          <div className="contact-card-icon">
            <PhoneIcon />
          </div>

          <h2>Call Us</h2>

          <p>Speak with our team directly.</p>

          <div className="contact-phone-list">
            {phoneNumbers.map((phone) => (
              <a
                href={`tel:${phone.link}`}
                className="contact-detail-link"
                key={phone.link}
              >
                <span className="contact-detail-icon">
                  <PhoneIcon />
                </span>

                <span>{phone.display}</span>

                <span className="contact-link-label">
                  Call Now <span aria-hidden="true">↗</span>
                </span>
              </a>
            ))}
          </div>
        </article>

        {/* EMAIL */}
        <article className="contact-card">
          <div className="contact-card-icon">
            <EmailIcon />
          </div>

          <h2>Email Us</h2>

          <p>
            Send us a message and
            <br />
            we’ll get back to you.
          </p>

          <a
            href="mailto:info@alexandrasfloral.com"
            className="contact-detail-link contact-email-link"
          >
            <span className="contact-detail-icon">
              <EmailIcon />
            </span>

            <span>info@alexandrasfloral.com</span>

            <span className="contact-link-label">
              <span aria-hidden="true">↗</span>
            </span>
          </a>
        </article>

      </section>

      {/* CLOSING BANNER */}
      <section className="contact-closing">
        <div className="contact-floral-decoration" aria-hidden="true">
          ✿
        </div>

        <div className="contact-closing-content">
          <h2>Let’s create something beautiful together.</h2>
          <p>We look forward to connecting with you.</p>
        </div>

        <div className="contact-heart-decoration" aria-hidden="true">
          ♡
        </div>
      </section>

    </main>
  )
}

export default Contact
