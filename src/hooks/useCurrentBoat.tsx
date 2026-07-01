import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import type { Boat } from '../types/database';

const STORAGE_KEY = 'yacht-app:current-boat-id';

interface CurrentBoatContextValue {
  boat: Boat | null;
  boatId: string | null;
  loading: boolean;
  selectBoat: (boat: Boat) => void;
  clearBoat: () => void;
}

const CurrentBoatContext = createContext<CurrentBoatContextValue>({
  boat: null,
  boatId: null,
  loading: true,
  selectBoat: () => {},
  clearBoat: () => {},
});

export function CurrentBoatProvider({ children }: { children: React.ReactNode }) {
  const [boat, setBoat] = useState<Boat | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedId = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedId) {
          const { data } = await supabase.from('boats').select('*').eq('id', storedId).maybeSingle();
          if (data) setBoat(data);
          else await AsyncStorage.removeItem(STORAGE_KEY);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectBoat = (nextBoat: Boat) => {
    setBoat(nextBoat);
    AsyncStorage.setItem(STORAGE_KEY, nextBoat.id);
  };

  const clearBoat = () => {
    setBoat(null);
    AsyncStorage.removeItem(STORAGE_KEY);
  };

  return (
    <CurrentBoatContext.Provider value={{ boat, boatId: boat?.id ?? null, loading, selectBoat, clearBoat }}>
      {children}
    </CurrentBoatContext.Provider>
  );
}

export function useCurrentBoat() {
  return useContext(CurrentBoatContext);
}
