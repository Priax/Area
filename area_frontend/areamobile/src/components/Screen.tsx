import type {ReactNode} from 'react';
import {ScrollView} from 'react-native';
import {Text} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {screen} from '@/src/theme';

type Props = {
  title: string;
  children: ReactNode;
};

export default function Screen({title, children}: Props) {
  return (
    <SafeAreaView style={screen.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={screen.content}
        keyboardShouldPersistTaps="handled">
        <Text style={screen.title} variant="headlineLarge">
          {title}
        </Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
