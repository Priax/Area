import SingleAccountCard from './single_account_card';

const spotifyLogo = require('@/assets/img/spotify_logo.png');

export default function SpotifyCard() {
  return (
    <SingleAccountCard
      service="SPOTIFY"
      logo={spotifyLogo}
      background="#191414"
      accent="#1ED760"
      buttonText="#191414"
    />
  );
}
