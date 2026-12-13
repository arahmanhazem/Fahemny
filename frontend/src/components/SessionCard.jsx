import { getSessionStatus, timeUntil, getPlatform } from '../utils/sessionTime';

function SessionCard({ session, canDelete, onDelete }) {
  const date = new Date(session.scheduledAt);
  const status = getSessionStatus(session.scheduledAt);

  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const day = date.getDate();
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  let statusText = 'Ended';
  if (status === 'upcoming') statusText = timeUntil(session.scheduledAt);
  if (status === 'live') statusText = 'Live now';

  return (
    <div className={`session-card ${status}`}>
      <div className="session-date">
        <span className="session-month">{month}</span>
        <span className="session-day">{day}</span>
      </div>

      <div className="session-info">
        <h3>{session.title}</h3>
        <p className="session-meta">{weekday}, {time} · {getPlatform(session.meetingLink)}</p>
      </div>

      <div className="session-side">
        <span className={`session-status ${status}`}>
          {status === 'live' && <span className="live-dot" />}
          {statusText}
        </span>
        {status === 'past' ? (
          <button type="button" className="join-btn" disabled>Join</button>
        ) : (
          <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="join-btn">
            Join
          </a>
        )}
        {canDelete && (
          <button type="button" className="link-btn session-remove" onClick={() => onDelete(session)}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export default SessionCard;