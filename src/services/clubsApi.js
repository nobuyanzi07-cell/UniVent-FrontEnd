import { apiRequest, isMockMode } from './apiClient';
import { mockClubs } from './mockClubs';

// API club (contact_email, logo_url, created_at) -> camelCase for the components
export function mapApiClub(c) {
  return {
    id: c.id,
    name: c.name,
    university: c.university ?? '',
    description: c.description ?? '',
    contactEmail: c.contact_email ?? null,
    logoUrl: c.logo_url ?? null,
    createdAt: c.created_at ?? null,
    ownerId: c.owner_id ?? null,
  };
}

export async function getClubs({ university } = {}) {
  if (isMockMode()) {
    return mockClubs.filter((c) => !university || c.university === university);
  }

  const data = await apiRequest('/api/clubs', { params: { university } });
  return (Array.isArray(data) ? data : (data?.items ?? [])).map(mapApiClub);
}

export async function getClubById(id) {
  if (isMockMode()) {
    const found = mockClubs.find((c) => String(c.id) === String(id));
    if (!found) {
      const err = new Error('Club not found.');
      err.status = 404;
      err.fields = {};
      throw err;
    }
    return found;
  }

  const data = await apiRequest(`/api/clubs/${encodeURIComponent(id)}`);
  return mapApiClub(data);
}

// ---- Create / Edit Club form (P2-17) ----

// Club form values -> request body. `university` is the university's name;
// the API also accepts it as an id.
export function toClubPayload(form) {
  return {
    name: form.name.trim(),
    university: form.university,
    description: form.description.trim(),
    contact_email: form.contactEmail.trim() || null,
    logo_url: form.logoUrl.trim() || null,
  };
}

// API field name -> form field name, used to show 400 errors next to inputs.
export const CLUB_FIELD_MAP = {
  university_id: 'university',
  contact_email: 'contactEmail',
  logo_url: 'logoUrl',
};

export async function createClub(form) {
  const data = await apiRequest('/api/clubs', {
    method: 'POST',
    body: toClubPayload(form),
  });
  return mapApiClub(data);
}

export async function updateClub(id, form) {
  const data = await apiRequest(`/api/clubs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: toClubPayload(form),
  });
  return mapApiClub(data);
}
