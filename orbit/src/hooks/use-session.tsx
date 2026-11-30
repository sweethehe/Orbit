import type { Session } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { checkOffline, useOnReconnect } from '@/hooks/use-network';
import { supabase } from '@/lib/supabase';

type SessionState = {
  session: Session | null;
  isLoading: boolean;
  // Ouverte sans réseau et sans session utilisable : on ne sait pas encore si la personne est connectée.
  waitingForNetwork: boolean;
  retrySession: () => void;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [waitingForNetwork, setWaitingForNetwork] = useState(false);

  useEffect(() => {
    // Le premier événement (INITIAL_SESSION) contient la session gardée sur le téléphone.
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Un jeton expiré se renouvelle auprès de Supabase. Sans réseau, c'est impossible :
      // INITIAL_SESSION arrive vide alors que la session est toujours gardée sur le téléphone.
      // Plutôt qu'afficher Connexion, on attend le réseau.
      if (event === 'INITIAL_SESSION' && !newSession) {
        checkOffline().then((offline) => {
          setWaitingForNetwork(offline);
          setIsLoading(false);
        });
        return;
      }
      setSession(newSession);
      setWaitingForNetwork(false);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // getSession renouvelle le jeton s'il le faut. Sans session au retour du réseau, on passe à Connexion.
  const retrySession = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session || !(await checkOffline())) {
      setSession(data.session);
      setWaitingForNetwork(false);
    }
  }, []);

  useOnReconnect(
    useCallback(() => {
      if (waitingForNetwork) retrySession();
    }, [waitingForNetwork, retrySession]),
  );

  return <SessionContext value={{ session, isLoading, waitingForNetwork, retrySession }}>{children}</SessionContext>;
}

export function useSession(): SessionState {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession doit être utilisé à l’intérieur de SessionProvider');
  return value;
}
