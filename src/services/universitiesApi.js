import { apiRequest, isMockMode } from './apiClient';
import { mockClubs } from './mockClubs';

// GET /api/universities -> [{ id, name, shortName }]
export async function listUniversities() {
  if (isMockMode()) {
    const names = [...new Set(mockClubs.map((c) => c.university))].sort();
    return names.map((name) => ({ id: name, name, shortName: '' }));
  }

  const data = await apiRequest('/api/universities');
  return (Array.isArray(data) ? data : (data?.items ?? [])).map((u) => ({
    id: u.id,
    name: u.name ?? '',
    shortName: u.short_name ?? '',
  }));
}
