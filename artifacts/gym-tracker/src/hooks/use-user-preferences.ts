import { useState, useEffect } from 'react';

export type WeightUnit = 'kg' | 'lbs';

export function useUserPreferences() {
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(() => {
    return (localStorage.getItem('ironlog-weight-unit') as WeightUnit) || 'kg';
  });

  useEffect(() => {
    localStorage.setItem('ironlog-weight-unit', weightUnit);
  }, [weightUnit]);

  return { weightUnit, setWeightUnit };
}
