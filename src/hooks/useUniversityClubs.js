import { useCallback, useEffect, useState } from 'react';
import { getClubs } from '../services/clubsApi';

// Clubs at one university, for the Create Event club dropdown.
// Pass an empty university to skip loading.
export function useUniversityClubs(university) {
  const [result, setResult] = useState({ key: null, clubs: [], error: null });
  const [reloadCount, setReloadCount] = useState(0);

  const requestKey = `${university}|${reloadCount}`;

  useEffect(() => {
    if (!university) return;
    let cancelled = false;

    getClubs({ university })
      .then((clubs) => {
        if (!cancelled) setResult({ key: requestKey, clubs, error: null });
      })
      .catch((error) => {
        if (!cancelled) setResult({ key: requestKey, clubs: [], error });
      });

    return () => {
      cancelled = true;
    };
  }, [university, requestKey]);

  const loading = Boolean(university) && result.key !== requestKey;
  const refetch = useCallback(() => setReloadCount((c) => c + 1), []);
  const current = Boolean(university) && !loading;

  return {
    clubs: current ? result.clubs : [],
    loading,
    error: current ? result.error : null,
    refetch,
  };
}
