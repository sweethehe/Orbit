import { render, screen, userEvent } from '@testing-library/react-native';

import { Chip } from '@/components/chip';
import { SegmentedControl } from '@/components/segmented-control';
import { ThemeProvider } from '@/hooks/use-theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Ce que VoiceOver et TalkBack reçoivent : le rôle, le nom et l'état de chaque élément.
describe('rôles et états annoncés', () => {
  it('une puce d’action est un bouton, une puce de choix un bouton radio coché ou non', async () => {
    await render(
      <>
        <Chip label="Netflix" small onPress={jest.fn()} />
        <Chip label="Streaming" selected onPress={jest.fn()} />
        <Chip label="Aucun" selected={false} onPress={jest.fn()} />
      </>,
      { wrapper: ThemeProvider },
    );

    expect(screen.getByRole('button', { name: 'Netflix' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Streaming' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Aucun' })).not.toBeChecked();
  });

  it('le choix du thème annonce l’option cochée et suit le toucher', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    await render(
      <SegmentedControl
        label="Thème"
        value="auto"
        onChange={onChange}
        options={[
          { value: 'auto', label: 'Auto' },
          { value: 'light', label: 'Clair' },
          { value: 'dark', label: 'Sombre' },
        ]}
      />,
      { wrapper: ThemeProvider },
    );

    expect(screen.getByRole('radio', { name: 'Auto' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Sombre' })).not.toBeChecked();

    await user.press(screen.getByRole('radio', { name: 'Sombre' }));
    expect(onChange).toHaveBeenCalledWith('dark');
  });
});
