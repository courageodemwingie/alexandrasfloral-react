import announcements from '../data/announcements.js'
import './AnnouncementBar.css'

function renderAnnouncementMessage(message) {
  return String(message).split(/(10%)/g).map((part, index) =>
    part === '10%' ? (
      <span className="announcement-highlight" key={index}>
        {part}
      </span>
    ) : (
      part
    )
  )
}

function AnnouncementBar() {
  if (announcements.length === 0) {
    return null
  }

  const hasMultipleAnnouncements = announcements.length > 1

  const tickerAnnouncements = [
    ...announcements,
    ...announcements,
  ]

  return (
    <div
      className="announcement-bar"
      aria-label="Website announcements"
    >
      <div className="announcement-viewport">
        <div
          className="announcement-track"
          style={{
            animation: hasMultipleAnnouncements
              ? `announcement-scroll ${announcements.length * 12}s linear infinite`
              : 'none',
          }}
        >
          {tickerAnnouncements.map((announcement, index) => (
            <div
              className="announcement-slide"
              key={`${announcement.id}-${index}`}
              aria-hidden={index >= announcements.length}
            >
              {announcement.image && (
                <img
                  className="announcement-image"
                  src={announcement.image}
                  alt={announcement.imageAlt || ''}
                />
              )}

              <span className="announcement-message">
                {renderAnnouncementMessage(announcement.message)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBar