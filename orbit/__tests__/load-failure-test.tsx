import { render, screen, userEvent } from '@testing-library/react-native';

import { LoadFailure } from '@/components/load-failure';
import { ThemeProvider } from '@/hooks/use-theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('<LoadFailure />', () => {
  it('sans réseau, affiche « Pas de connexion » et recharge au toucher de « Réessayer »', async () => {
    const onRetry = jest.fn();
    const user = userEvent.setup();
    await render(<LoadFailure offline onRetry={onRetry} />, { wrapper: ThemeProvider });

    expect(screen.getByText('Pas de connexion')).toBeOnTheScreen();
    expect(screen.queryByText('Impossible de charger tes abonnements.')).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('avec du réseau, affiche l’erreur serveur et non « Pas de connexion »', async () => {
    await render(<LoadFailure offline={false} onRetry={jest.fn()} />, { wrapper: ThemeProvider });

    expect(screen.getByText('Impossible de charger tes abonnements.')).toBeOnTheScreen();
    expect(screen.queryByText('Pas de connexion')).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeOnTheScreen();
  });
});
