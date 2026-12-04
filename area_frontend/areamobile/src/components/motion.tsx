import {useEffect, type ReactNode} from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {Text} from 'react-native-paper';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const SYSTEM = ReduceMotion.System;

export const listItemLayout = {
  entering: FadeIn.duration(250).reduceMotion(SYSTEM),
  exiting: FadeOut.duration(200).reduceMotion(SYSTEM),
  layout: LinearTransition.springify().damping(18).reduceMotion(SYSTEM),
};

type AppearProps = {
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function Appear({index = 0, style, children}: AppearProps) {
  return (
    <Animated.View
      style={style}
      entering={FadeInDown.duration(350)
        .delay(index * 70)
        .reduceMotion(SYSTEM)}>
      {children}
    </Animated.View>
  );
}

export function ListItem({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <Animated.View style={style} {...listItemLayout}>
      {children}
    </Animated.View>
  );
}

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressableScale({
  style,
  children,
  onPressIn,
  onPressOut,
  ...props
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));
  return (
    <AnimatedPressable
      {...props}
      style={[style, animatedStyle]}
      onPressIn={event => {
        scale.value = withSpring(0.96, {duration: 150, reduceMotion: SYSTEM});
        onPressIn?.(event);
      }}
      onPressOut={event => {
        scale.value = withSpring(1, {duration: 250, reduceMotion: SYSTEM});
        onPressOut?.(event);
      }}>
      {children}
    </AnimatedPressable>
  );
}

type FlashProps = {
  message: string | null;
  onHide: () => void;
  durationMs?: number;
  style?: StyleProp<ViewStyle>;
};

export function FlashMessage({
  message,
  onHide,
  durationMs = 3000,
  style,
}: FlashProps) {
  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = setTimeout(onHide, durationMs);
    return () => clearTimeout(timer);
  }, [message, onHide, durationMs]);

  if (!message) {
    return null;
  }
  return (
    <Animated.View
      style={style}
      entering={FadeInDown.duration(250).reduceMotion(SYSTEM)}
      exiting={FadeOut.duration(300).reduceMotion(SYSTEM)}>
      <Text>{message}</Text>
    </Animated.View>
  );
}
