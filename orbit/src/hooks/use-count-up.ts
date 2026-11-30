import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

// Montant qui défile jusqu'à sa valeur, image par image (requestAnimationFrame), avec une fin ralentie.
// fromZero : part de 0 au premier affichage (total de l'accueil) ; sinon, ne défile qu'aux changements.
// Avec « Réduire les animations », la valeur s'affiche directement.
export function useCountUp(target: number, duration: number, fromZero = false): number {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(fromZero ? 0 : target);
  // Valeur affichée à l'instant : le défilement suivant repart d'elle, même s'il interrompt le précédent.
  const current = useRef(shown);

  useEffect(() => {
    if (reduced) return;
    const from = current.current;
    const startedAt = Date.now();
    let frame = requestAnimationFrame(function step() {
      const progress = Math.min(1, (Date.now() - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      current.current = from + (target - from) * eased;
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduced]);

  return reduced ? target : shown;
}
