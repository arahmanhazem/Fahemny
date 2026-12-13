// a session counts as "live" from its start time until 2 hours later
const LIVE_WINDOW_MS = 2 * 60 * 60 * 1000;

// 'upcoming' (hasn't started), 'live' (started less than 2 hours ago) or 'past'
export function getSessionStatus(scheduledAt) {
  const start = new Date(scheduledAt).getTime();
  const now = Date.now();
  if (now < start) return 'upcoming';
  if (now < start + LIVE_WINDOW_MS) return 'live';
  return 'past';
}

// a friendly countdown, e.g. "in 20 min", "in 3 hours", "tomorrow", "in 5 days"
export function timeUntil(scheduledAt) {
  const minutes = Math.round((new Date(scheduledAt) - Date.now()) / 60000);
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `in ${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}

// which platform the link is for (the backend only allows these three)
export function getPlatform(link) {
  try {
    const host = new URL(link).hostname;
    if (host.includes('zoom')) return 'Zoom';
    if (host.includes('meet.google')) return 'Google Meet';
    if (host.includes('youtu')) return 'YouTube';
  } catch {
    // not a valid link, fall through
  }
  return 'Online';
}