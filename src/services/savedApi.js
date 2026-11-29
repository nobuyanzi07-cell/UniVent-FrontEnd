import { apiRequest } from './apiClient.js';
import { mapApiEvent } from './eventsApi.js';

// The API returns [{ id, event_id, created_at, event }]; the components want events.
export async function getSavedEvents() {
  const data = await apiRequest('/api/me/saved');
  return (Array.isArray(data) ? data : []).map((entry) => mapApiEvent(entry.event));
}

export const saveEvent = (eventId) =>
  apiRequest('/api/me/saved', { method: 'POST', body: { event_id: eventId } });

export const unsaveEvent = (eventId) =>
  apiRequest(`/api/me/saved/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
