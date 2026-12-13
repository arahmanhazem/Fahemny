import { useEffect, useState } from 'react';
import { getCourseSessions, createSession, deleteSession } from '../api/sessions';
import { getSessionStatus } from '../utils/sessionTime';
import SessionCard from './SessionCard';
import CameraIcon from './CameraIcon';

const emptyForm = { title: '', meetingLink: '', date: '', time: '' };

function LiveSessions({ courseId, canManage, isEnrolled }) {
  const canView = canManage || isEnrolled; // the backend only shows sessions to the course's educator, admins and enrolled students

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!canView) return;
    getCourseSessions(courseId)
      .then((list) => setSessions(list))
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'))
      .finally(() => setLoading(false));
  }, [courseId, canView]);

  const reload = async () => {
    setSessions(await getCourseSessions(courseId));
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.title.trim() || !form.meetingLink.trim() || !form.date || !form.time) {
      setError('Fill in the title, link, date and time');
      return;
    }

    // join the date and time boxes into one moment, e.g. "2026-12-20T19:00"
    const scheduledAt = new Date(`${form.date}T${form.time}`);
    if (scheduledAt < new Date()) {
      setError('Pick a date and time in the future');
      return;
    }

    setSaving(true);
    try {
      await createSession(courseId, {
        title: form.title.trim(),
        meetingLink: form.meetingLink.trim(),
        scheduledAt: scheduledAt.toISOString(),
      });
      setForm(emptyForm);
      setMessage('Session scheduled');
      await reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (session) => {
    if (!window.confirm(`Remove the session "${session.title}"?`)) return;
    setError('');
    setMessage('');
    try {
      await deleteSession(session._id);
      setSessions((prev) => prev.filter((s) => s._id !== session._id));
      setMessage('Session removed');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  const heading = (
    <h2 className="sessions-title">
      <CameraIcon /> Live sessions
    </h2>
  );

  // students who aren't enrolled just see a short message
  if (!canView) {
    return (
      <section>
        {heading}
        <p className="session-empty">Enroll in this course to see its live sessions.</p>
      </section>
    );
  }

  const upcoming = sessions.filter((s) => getSessionStatus(s.scheduledAt) !== 'past');
  const past = sessions.filter((s) => getSessionStatus(s.scheduledAt) === 'past').reverse();
  const today = new Date().toLocaleDateString('en-CA'); // today as YYYY-MM-DD, so the date picker can't go back in time

  return (
    <section>
      {heading}

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {canManage && (
        <form className="session-form" onSubmit={handleSubmit}>
          <p className="session-label">New session</p>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Title, e.g. Revision before the midterm"
          />
          <input
            name="meetingLink"
            type="url"
            value={form.meetingLink}
            onChange={handleChange}
            placeholder="Zoom, Google Meet or YouTube link"
          />
          <div className="session-form-row">
            <label>
              Date
              <input name="date" type="date" min={today} value={form.date} onChange={handleChange} />
            </label>
            <label>
              Time
              <input name="time" type="time" value={form.time} onChange={handleChange} />
            </label>
          </div>
          <button type="submit" disabled={saving}>
            {saving ? 'Scheduling...' : 'Schedule'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading sessions...</p>
      ) : (
        <>
          <p className="session-label">Upcoming · {upcoming.length}</p>
          {upcoming.length === 0 ? (
            <p className="session-empty">
              No upcoming sessions yet.{canManage ? ' Schedule one above.' : ''}
            </p>
          ) : (
            upcoming.map((session) => (
              <SessionCard key={session._id} session={session} canDelete={canManage} onDelete={handleDelete} />
            ))
          )}

          {past.length > 0 && (
            <>
              <p className="session-label">Past · {past.length}</p>
              {past.map((session) => (
                <SessionCard key={session._id} session={session} canDelete={canManage} onDelete={handleDelete} />
              ))}
            </>
          )}
        </>
      )}
    </section>
  );
}

export default LiveSessions;