
import '../styles/about.css'

import mainFloralImage from '../assets/floral box arrangement.webp'
import handFloralImage from '../assets/small floral box arrangement.webp'
import wrappedArrangementImage from '../assets/box arrangement with white wrap.webp'
import flowerStorageImage from '../assets/floral bucket storage.webp'

const floralImages = {
  main: mainFloralImage,
  hand: handFloralImage,
  lowerLeft: wrappedArrangementImage,
  lowerRight: flowerStorageImage,
}

function About() {
  return (
    <main className="about-page">
      <section className="about-section">
        <div className="about-container">
          <div className="about-editorial">

            {/* INTRO */}
            <div className="about-intro-block">
              <p className="about-eyebrow">WHY WE EXIST</p>

              <h2>Flowers should feel like part of life.</h2>

              <p className="about-intro">
                We want flowers to be something you can give without
                waiting for the perfect occasion.
              </p>

              <p className="about-description">
                Beautiful flowers shouldn't mean spending a fortune.
                We believe there should be room for a little luxury at
                every price point.
              </p>
            </div>

            {/* MAIN IMAGE */}
            <div className="about-main-image">
              <img
                src={floralImages.main}
                alt="Floral box arrangement by Alexandra's Floral"
                loading="eager"
              />
            </div>

            {/* SECONDARY STORY */}
            <div className="about-story-block">
              <p className="about-eyebrow">FOR EVERY MOMENT</p>

              <h3>Not every bouquet needs a big occasion.</h3>

              <p>
                A birthday. A thank-you. An apology. Or simply,
                "I saw this and thought of you."
              </p>
            </div>

            {/* HAND-HELD IMAGE */}
            <div className="about-hand-image">
              <img
                src={floralImages.hand}
                alt="A hand holding a floral box arrangement from Alexandra's Floral"
                loading="lazy"
              />
            </div>

            {/* LOWER IMAGE PAIR */}
            <div className="about-image-pair">
              <div className="about-small-image">
                <img
                  src={floralImages.lowerLeft}
                  alt="Floral and fruit arrangement by Alexandra's Floral"
                  loading="lazy"
                />
              </div>

              <div className="about-small-image">
                <img
                  src={floralImages.lowerRight}
                  alt="Fresh flowers arranged in buckets at Alexandra's Floral"
                  loading="lazy"
                />
              </div>
            </div>

            {/* BRAND STATEMENT */}
            <div className="about-statement">
              <p>Beautiful flowers shouldn't feel out of reach.</p>
            </div>

          </div>
        </div>
      </section>
    </main>
  )
}

export default About
