// Mirrors the API's rules. The server enforces them; this only decides which buttons to show.

// The event's creator, or the owner of its club.
export function canManageEvent(user, event) {
  if (!user || !event) return false;
  return event.createdBy === user.id || event.clubOwnerId === user.id;
}

export function canManageClub(user, club) {
  return Boolean(user && club && club.ownerId === user.id);
}
