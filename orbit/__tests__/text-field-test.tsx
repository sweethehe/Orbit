import { render, screen } from '@testing-library/react-native';

import { TextField } from '@/components/text-field';
import { ThemeProvider } from '@/hooks/use-theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const LABEL = 'Site du service (optionnel)';
const HELP = 'On récupère l’icône du site. Sans lien, on garde l’initiale.';
const ERROR = 'Ajoute le domaine complet, par ex. deezer.com.';

describe('<TextField />', () => {
  it('affiche l’aide sous le champ tant qu’il n’y a pas d’erreur', async () => {
    await render(<TextField label={LABEL} help={HELP} />, { wrapper: ThemeProvider });

    expect(screen.getByLabelText(LABEL)).toBeOnTheScreen();
    expect(screen.getByText(HELP)).toBeOnTheScreen();
  });

  it('remplace l’aide par le message d’erreur reçu', async () => {
    await render(<TextField label={LABEL} help={HELP} error={ERROR} />, { wrapper: ThemeProvider });

    expect(screen.getByText(ERROR)).toBeOnTheScreen();
    expect(screen.queryByText(HELP)).not.toBeOnTheScreen();
  });
});
