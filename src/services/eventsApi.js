import { apiRequest, isMockMode } from './apiClient';
import { mockClubEventIds } from './mockClubs';
import { mockEvents } from './mockEvents';

// API start_at "2026-12-05T18:00:00Z" -> date "2026-12-05", time "18:00:00".
// The server stores the local (Nairobi) wall-clock time and only appends "Z",
// so we read the text as it is instead of converting time zones.
function splitStart(startAt) {
  if (typeof startAt !== 'string' || startAt.length < 10) {
    return { startDate: null, startTime: null };
  }
  const time = startAt.length >= 16 ? startAt.slice(11, 16) : null;
  return {
    startDate: startAt.slice(0, 10),
    startTime: time ? `${time}:00` : null,
  };
}

// API event (title, start_at, price_kes, ...) -> the shape the components
// already use (name, startDate, venueName, priceMin, ...).
export function mapApiEvent(e) {
  const price = e.price_kes ?? null;
  const { startDate, startTime } = splitStart(e.start_at);

  return {
    id: e.id,
    name: e.title ?? '',
    description: e.description ?? '',
    imageUrl: e.image_url ?? null,
    startDate,
    startTime,
    venueName: e.venue ?? '',
    city: e.city ?? '',
    country: 'Kenya',
    lat: null,
    lng: null,
    priceMin: price,
    priceMax: price,
    currency: price == null ? null : 'KES',
    capacity: e.capacity ?? null,
    category: e.category ?? null,
    ticketUrl: null,
    clubId: e.club_id ?? e.club?.id ?? null,
    clubName: e.club?.name ?? null,
    universityId: e.university_id ?? e.university?.id ?? null,
    universityName: e.university?.name ?? null,
  };
}

function searchMock({ keyword, clubId }) {
  const k = keyword?.toLowerCase();
  const clubEventIds =
    clubId == null ? null : (mockClubEventIds[String(clubId)] ?? []);

  return mockEvents.filter(
    (e) =>
      (!clubEventIds || clubEventIds.includes(e.id)) &&
      (!k ||
        e.name.toLowerCase().includes(k) ||
        e.description.toLowerCase().includes(k) ||
        e.venueName.toLowerCase().includes(k))
  );
}

// keyword -> ?q=, university -> ?university=, clubId -> ?club_id=
// Category, free-only and sorting are done in the Browse page.
export async function searchEvents({ keyword, university, clubId } = {}) {
  if (isMockMode()) return searchMock({ keyword, clubId });

  const data = await apiRequest('/api/events', {
    params: { q: keyword, university, club_id: clubId },
  });
  return (Array.isArray(data) ? data : (data?.items ?? [])).map(mapApiEvent);
}

export async function getEventById(id) {
  if (isMockMode()) {
    const found = mockEvents.find((e) => e.id === id);
    if (!found) {
      const err = new Error('Event not found');
      err.status = 404;
      throw err;
    }
    return found;
  }

  const data = await apiRequest(`/api/events/${encodeURIComponent(id)}`);
  return mapApiEvent(data);
}

export async function deleteEvent(id) {
  if (isMockMode()) return;
  await apiRequest(`/api/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
}