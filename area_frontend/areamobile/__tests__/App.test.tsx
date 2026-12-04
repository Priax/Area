import {render, screen} from '@testing-library/react-native';
import App from '@/App';

it("affiche la connexion quand aucune session n'est enregistrée", async () => {
  await render(<App />);
  expect(await screen.findByPlaceholderText('Email')).toBeTruthy();
});
