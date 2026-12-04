import SingleAccountCard from './single_account_card';

const threadsLogo = require('@/assets/img/threads_logo.png');

export default function ThreadCard() {
  return (
    <SingleAccountCard
      service="THREADS"
      logo={threadsLogo}
      background="#000000"
      accent="#FFFFFF"
      buttonText="#000000"
    />
  );
}
