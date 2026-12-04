import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native';
import Screen from '@/src/components/Screen';
import {Appear} from '@/src/components/motion';
import type {TabScreenProps} from '@/src/navigation/types';
import GmailCard from '@/components/cards_service/gmail_card';
import SpotifyCard from '@/components/cards_service/spotify_card';
import ThreadCard from '@/components/cards_service/thread_card';

export default function ServicesPage(_props: TabScreenProps<'Services'>) {
  const {t} = useTranslation();
  return (
    <Screen title={t('Services')}>
      <Appear index={0} style={styles.row}>
        <GmailCard />
      </Appear>
      <Appear index={1} style={styles.row}>
        <SpotifyCard />
      </Appear>
      <Appear index={2} style={styles.row}>
        <ThreadCard />
      </Appear>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    alignItems: 'center',
  },
});
