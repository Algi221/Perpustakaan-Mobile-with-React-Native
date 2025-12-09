import React, {useEffect} from 'react';
import {View, StyleSheet, Dimensions} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const {width, height} = Dimensions.get('window');

const FloatingCircle = ({delay, size, startX, startY}: {delay: number; size: number; startX: number; startY: number}) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0.1);

  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(startY + Math.random() * 200 - 100, {
        duration: 3000 + delay * 500,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );

    translateX.value = withRepeat(
      withTiming(startX + Math.random() * 150 - 75, {
        duration: 4000 + delay * 300,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );

    scale.value = withRepeat(
      withSpring(1.2, {
        damping: 2,
        stiffness: 50,
      }),
      -1,
      true,
    );

    opacity.value = withRepeat(
      withTiming(0.3, {
        duration: 2000 + delay * 200,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {translateY: translateY.value},
        {translateX: translateX.value},
        {scale: scale.value},
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: startX - size / 2,
          top: startY - size / 2,
        },
        animatedStyle,
      ]}
    />
  );
};

const GradientBlob = ({delay, size, startX, startY, color}: {delay: number; size: number; startX: number; startY: number; color: string}) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.15);

  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(startY + Math.random() * 300 - 150, {
        duration: 5000 + delay * 700,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );

    translateX.value = withRepeat(
      withTiming(startX + Math.random() * 200 - 100, {
        duration: 6000 + delay * 500,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );

    scale.value = withRepeat(
      withSpring(1.3, {
        damping: 3,
        stiffness: 40,
      }),
      -1,
      true,
    );

    opacity.value = withRepeat(
      withTiming(0.25, {
        duration: 3000 + delay * 300,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {translateY: translateY.value},
        {translateX: translateX.value},
        {scale: scale.value},
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        styles.blob,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          left: startX - size / 2,
          top: startY - size / 2,
        },
        animatedStyle,
      ]}
    />
  );
};

export default function AnimatedBackground() {
  const circles = [];
  const blobs = [];

  // Generate floating circles
  for (let i = 0; i < 12; i++) {
    circles.push({
      id: i,
      delay: i * 200,
      size: 60 + Math.random() * 80,
      startX: Math.random() * width,
      startY: Math.random() * height,
    });
  }

  // Generate gradient blobs
  const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];
  for (let i = 0; i < 6; i++) {
    blobs.push({
      id: i,
      delay: i * 300,
      size: 120 + Math.random() * 150,
      startX: Math.random() * width,
      startY: Math.random() * height,
      color: colors[i % colors.length],
    });
  }

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Gradient Blobs */}
      {blobs.map((blob) => (
        <GradientBlob
          key={`blob-${blob.id}`}
          delay={blob.delay}
          size={blob.size}
          startX={blob.startX}
          startY={blob.startY}
          color={blob.color}
        />
      ))}
      
      {/* Floating Circles */}
      {circles.map((circle) => (
        <FloatingCircle
          key={`circle-${circle.id}`}
          delay={circle.delay}
          size={circle.size}
          startX={circle.startX}
          startY={circle.startY}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  circle: {
    position: 'absolute',
    backgroundColor: '#3b82f6',
    shadowColor: '#3b82f6',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 5,
  },
  blob: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 8,
  },
});

