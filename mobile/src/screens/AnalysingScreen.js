import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Image, ScrollView, StatusBar, StyleSheet, Text, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMainFonts } from '../components/MainHeader';
import PrimaryButton from '../components/PrimaryButton';
import translations, { predictionErrorKeys } from '../locales/analysing';
import { languageKey } from '../locales/language';

const palette = {
  white: '#FFFFFF',
  mint: '#E6F4EA',
  green: '#16803C',
  text: '#1A2B20',
  muted: '#4A5C50',
  ring: '#C3D0C6',
  mintRing: '#CDE6D6',
  error: '#A3231A',
};

const urduFontAssets = {
  NastaliqRegular: require('@expo-google-fonts/noto-nastaliq-urdu/400Regular/NotoNastaliqUrdu_400Regular.ttf'),
  NastaliqBold: require('@expo-google-fonts/noto-nastaliq-urdu/700Bold/NotoNastaliqUrdu_700Bold.ttf'),
};
const urduFonts = {
  regular: { fontFamily: 'NastaliqRegular', fontWeight: 'normal' },
  bold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
};
const beamHeight = 4;

export default function AnalysingScreen({ photo, error = null, onCancel, onRetry }) {
  const insets = useSafeAreaInsets();
  const mainFonts = useMainFonts();
  const [urduFontsLoaded] = useFonts(urduFontAssets);
  const [language, setLanguage] = useState(null);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [frameHeight, setFrameHeight] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const hasError = error !== null;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(languageKey).then((savedLanguage) => {
      if (active) setLanguage(savedLanguage === 'ur' ? 'ur' : 'en');
    }).catch(() => {
      if (active) setLanguage('en');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    let receivedChange = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      receivedChange = true;
      setReduceMotion(enabled);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active && !receivedChange) setReduceMotion(enabled);
    }).catch(() => {
      // Keep the static scan line if the system preference is unavailable.
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const animate = Boolean(language && frameHeight) && !reduceMotion && !hasError;
  useEffect(() => {
    if (!animate) return;
    progress.setValue(0);
    const animation = Animated.loop(Animated.timing(progress, {
      toValue: 1,
      duration: 2400,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
      isInteraction: false,
    }));
    animation.start();
    return () => animation.stop();
  }, [animate, progress]);

  if (!language) return <View style={styles.screen} />;

  const copy = translations[language];
  const urdu = language === 'ur';
  const fonts = urdu ? (urduFontsLoaded ? urduFonts : {}) : mainFonts;
  const strongFont = fonts.extraBold || fonts.bold;
  const message = copy.errors[predictionErrorKeys.get(error)] || copy.errors.generic;
  const translateY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, Math.max(0, frameHeight - beamHeight), 0],
  });
  const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        urdu && styles.rtl,
        { paddingTop: Math.max(56, insets.top + 16), paddingBottom: Math.max(28, insets.bottom + 12) },
      ]}
    >
      <StatusBar barStyle="dark-content" backgroundColor={palette.white} />
      <View style={styles.frame} onLayout={(event) => setFrameHeight(event.nativeEvent.layout.height)}>
        <Image
          source={{ uri: photo.uri }}
          accessibilityLabel={copy.photo}
          accessible
          resizeMode="contain"
          style={styles.photo}
        />
        {!hasError && (
          <Animated.View
            pointerEvents="none"
            style={[styles.beam, animate ? { transform: [{ translateY }] } : styles.staticBeam]}
          >
            <View style={styles.beamGlow} />
            <View style={styles.beamInnerGlow} />
            <View style={styles.beamLine} />
          </Animated.View>
        )}
        <View pointerEvents="none" style={[styles.corner, styles.topLeft]} />
        <View pointerEvents="none" style={[styles.corner, styles.topRight]} />
        <View pointerEvents="none" style={[styles.corner, styles.bottomLeft]} />
        <View pointerEvents="none" style={[styles.corner, styles.bottomRight]} />
      </View>

      <Text accessibilityRole="header" style={[styles.title, strongFont, urdu && styles.urduTitle]}>
        {hasError ? copy.errorTitle : copy.title}
      </Text>
      <Text
        accessibilityLiveRegion={hasError ? 'polite' : 'none'}
        style={[styles.description, fonts.regular, urdu && styles.urduBody, hasError && styles.error]}
      >
        {hasError ? message : copy.description}
      </Text>

      {!hasError && (
        <View style={styles.steps}>
          <View style={styles.step}>
            <View style={[styles.ring, styles.ready]}>
              <Ionicons name="checkmark" color={palette.white} size={17} />
            </View>
            <Text style={[styles.stepText, fonts.bold, urdu && styles.urduBody]}>{copy.photoReady}</Text>
          </View>
          <View accessible accessibilityRole="progressbar" accessibilityLabel={copy.analysing} style={styles.step}>
            <Animated.View style={[
              styles.ring, styles.activeRing, animate && { transform: [{ rotate }] },
            ]} />
            <Text style={[styles.stepText, styles.activeText, strongFont, urdu && styles.urduBody]}>
              {copy.analysing}
            </Text>
          </View>
          <View style={styles.step}>
            <View style={styles.ring} />
            <Text style={[styles.stepText, styles.waitingText, fonts.bold, urdu && styles.urduBody]}>
              {copy.lookForDisease}
            </Text>
          </View>
          <View style={styles.step}>
            <View style={styles.ring} />
            <Text style={[styles.stepText, styles.waitingText, fonts.bold, urdu && styles.urduBody]}>
              {copy.measure}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.footer}>
        {hasError && (
          <PrimaryButton
            title={copy.retry}
            onPress={onRetry}
            style={[styles.button, styles.retry]}
            textStyle={[styles.buttonText, fonts.bold, urdu && styles.urduBody]}
          />
        )}
        <PrimaryButton
          title={copy.cancel}
          onPress={onCancel}
          secondary
          style={[styles.button, styles.cancel]}
          textStyle={[styles.buttonText, styles.cancelText, fonts.bold, urdu && styles.urduBody]}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.white },
  content: { flexGrow: 1, width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 24 },
  rtl: { direction: 'rtl' },
  frame: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 340,
    overflow: 'hidden',
    borderRadius: 28,
    backgroundColor: palette.mint,
  },
  photo: { width: '100%', height: '100%' },
  corner: { position: 'absolute', width: 32, height: 32, borderColor: palette.green },
  topLeft: { top: 16, left: 16, borderTopWidth: 3.5, borderLeftWidth: 3.5, borderTopLeftRadius: 8 },
  topRight: { top: 16, right: 16, borderTopWidth: 3.5, borderRightWidth: 3.5, borderTopRightRadius: 8 },
  bottomLeft: { bottom: 16, left: 16, borderBottomWidth: 3.5, borderLeftWidth: 3.5, borderBottomLeftRadius: 8 },
  bottomRight: { bottom: 16, right: 16, borderBottomWidth: 3.5, borderRightWidth: 3.5, borderBottomRightRadius: 8 },
  beam: { position: 'absolute', top: 0, left: 0, right: 0, height: beamHeight },
  staticBeam: { top: '50%' },
  beamGlow: { position: 'absolute', top: -11, left: 0, right: 0, height: 26, backgroundColor: '#16803C10' },
  beamInnerGlow: { position: 'absolute', top: -5, left: 0, right: 0, height: 14, backgroundColor: '#16803C22' },
  beamLine: { height: beamHeight, backgroundColor: palette.green },
  title: {
    marginTop: 28, color: palette.text, fontSize: 27, lineHeight: 34,
    fontWeight: '800', letterSpacing: -0.5, textAlign: 'center', includeFontPadding: false,
  },
  description: {
    marginTop: 8, color: palette.muted, fontSize: 16, lineHeight: 22,
    textAlign: 'center', includeFontPadding: false,
  },
  steps: { marginTop: 22, paddingHorizontal: 8, gap: 12 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 28 },
  ring: { width: 26, height: 26, borderWidth: 3, borderRadius: 13, borderColor: palette.ring },
  ready: { backgroundColor: palette.green, borderColor: palette.green, alignItems: 'center', justifyContent: 'center' },
  activeRing: { borderColor: palette.mintRing, borderTopColor: palette.green },
  stepText: { flex: 1, color: palette.text, fontSize: 16, lineHeight: 22, fontWeight: '600', includeFontPadding: false },
  activeText: { fontWeight: '800' },
  waitingText: { color: palette.muted },
  error: { color: palette.error },
  urduTitle: { lineHeight: 52, letterSpacing: 0 },
  urduBody: { lineHeight: 34 },
  footer: { marginTop: 'auto', paddingTop: 28, gap: 10 },
  button: { minHeight: 54, marginVertical: 0, paddingVertical: 8, borderRadius: 16 },
  retry: { backgroundColor: palette.green },
  cancel: { borderColor: palette.ring, backgroundColor: palette.white },
  buttonText: { fontSize: 16, lineHeight: 22, textAlign: 'center', includeFontPadding: false },
  cancelText: { color: '#33473A' },
});
