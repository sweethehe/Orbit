import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { makeTheme, type Theme, type ThemePreference } from '@/constants/theme';

const STORAGE_KEY = 'orbit.theme';

type ThemeContextValue = Theme & {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  isLoaded: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('auto');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'auto' || stored === 'light' || stored === 'dark') setPreferenceState(stored);
      })
      .finally(() => setIsLoaded(true));
  }, []);

  function setPreference(next: ThemePreference) {
    setPreferenceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next);
  }

  const scheme = preference === 'auto' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  const theme = makeTheme(scheme);

  return <ThemeContext value={{ ...theme, preference, setPreference, isLoaded }}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (!value) throw new Error('useTheme doit être utilisé à l’intérieur de ThemeProvider');
  return value;
}
