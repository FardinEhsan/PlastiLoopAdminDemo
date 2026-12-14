import { useEffect, useState } from 'react';
import { useAuth } from './auth';

// Runs an API call and returns { data, error, errorStatus, loading, reload }. Re-runs when `deps` change.
export function useApi(fn, deps = []) {
  const { expire } = useAuth();
  const [state, setState] = useState({ data: null, error: null, errorStatus: null, loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null, errorStatus: null }));
    fn()
      .then((data) => active && setState({ data, error: null, errorStatus: null, loading: false }))
      .catch((err) => {
        if (err.status === 401) return expire(); // session ended: App sends the user to the login page
        if (active) setState({ data: null, error: err.message, errorStatus: err.status ?? null, loading: false });
      });
    return () => { active = false; };
  }, [tick, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ...state, reload: () => setTick((t) => t + 1) };
}
