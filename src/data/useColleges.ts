import { useEffect, useState } from "react";
import { getColleges, type College } from "./colleges";
export function useColleges() {
  const [data, setData] = useState<College[]>();
  const [error, setError] = useState(false);
  useEffect(() => { getColleges().then(setData).catch(() => setError(true)); }, []);
  return { data, error };
}
