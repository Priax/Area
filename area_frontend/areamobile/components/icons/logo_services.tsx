import {Image, StyleSheet, type ImageSourcePropType} from 'react-native';

const logos: Record<string, ImageSourcePropType> = {
  DISCORD: require('@/assets/img/discord-square-color-icon.png'),
  OSU: require('@/assets/img/Osu_logo.png'),
  RIOT: require('@/assets/img/riot_logo.png'),
  GMAIL: require('@/assets/img/gmail_logo.png'),
  SPOTIFY: require('@/assets/img/spotify_logo.png'),
  THREADS: require('@/assets/img/threads_logo.png'),
};
const genericLogo = require('@/assets/img/generic_logo.png');

type Props = {
  serviceName: string;
  size?: number;
};

export default function LogoServices({serviceName, size = 40}: Props) {
  return (
    <Image
      source={logos[serviceName] ?? genericLogo}
      style={[styles.logo, {width: size, height: size}]}
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    marginRight: 10,
  },
});
