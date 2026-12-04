import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { makeTheme, type Theme, type ThemePreference } from '@/constants/theme';

const STORAGE_KEY = 'orbit.theme';

type ThemeContextValue = Theme & {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  // Après une suppression du compte : le choix est déjà effacé du téléphone, on revient à Auto.
  resetPreference: () => void;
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

  // Les éléments natifs (calendrier, alertes, clavier) suivent le thème du téléphone, pas celui d'Orbit :
  // on leur impose le choix fait dans le Profil. 'auto' retire ce forçage.
  useEffect(() => {
    Appearance.setColorScheme(preference);
  }, [preference]);

  function setPreference(next: ThemePreference) {
    setPreferenceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next);
  }

  function resetPreference() {
    setPreferenceState('auto');
  }

  const scheme = preference === 'auto' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  const theme = makeTheme(scheme);

  return <ThemeContext value={{ ...theme, preference, setPreference, resetPreference, isLoaded }}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (!value) throw new Error('useTheme doit être utilisé à l’intérieur de ThemeProvider');
  return value;
}
