import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LanguagePicker from '../components/LanguagePicker';
import PrimaryButton from '../components/PrimaryButton';
import translations from '../locales/welcome';
import { languageKey } from '../locales/language';

const logo = require('../assets/welcome-mark.png');

const palette = {
  green: '#16803C',
  deepGreen: '#123B25',
  mint: '#E6F4EA',
  card: '#F4F8F5',
  white: '#FFFFFF',
  text: '#1A2B20',
  muted: '#4A5C50',
};

const fontAssets = {
  JakartaRegular: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
  JakartaSemibold: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
  JakartaBold: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
  JakartaExtraBold: require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
  NastaliqRegular: require('@expo-google-fonts/noto-nastaliq-urdu/400Regular/NotoNastaliqUrdu_400Regular.ttf'),
  NastaliqBold: require('@expo-google-fonts/noto-nastaliq-urdu/700Bold/NotoNastaliqUrdu_700Bold.ttf'),
};

const fontStyles = {
  en: {
    regular: { fontFamily: 'JakartaRegular', fontWeight: 'normal' },
    semibold: { fontFamily: 'JakartaSemibold', fontWeight: 'normal' },
    bold: { fontFamily: 'JakartaBold', fontWeight: 'normal' },
    extraBold: { fontFamily: 'JakartaExtraBold', fontWeight: 'normal' },
  },
  ur: {
    regular: { fontFamily: 'NastaliqRegular', fontWeight: 'normal' },
    semibold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
    bold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
    extraBold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
  },
};

export default function WelcomeScreen({ navigation }) {
  const [language, setLanguage] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(languageKey)
      .then((savedLanguage) => {
        if (active) setLanguage(savedLanguage === 'ur' ? 'ur' : 'en');
      })
      .catch(() => {
        if (active) setLanguage('en');
      });
    return () => { active = false; };
  }, []);

  function selectLanguage(nextLanguage) {
    setLanguage(nextLanguage);
    setPickerOpen(false);
    AsyncStorage.setItem(languageKey, nextLanguage).catch((error) => {
      console.warn('Could not save the Welcome language preference.', error);
    });
  }

  const statusBar = isFocused && <StatusBar barStyle="dark-content" backgroundColor={palette.mint} />;

  if (!language || (!fontsLoaded && !fontError)) {
    return <View style={styles.loading}>{statusBar}</View>;
  }

  const urdu = language === 'ur';
  const copy = translations[language];
  const fonts = fontsLoaded ? fontStyles[language] : {};
  const direction = urdu ? styles.rtl : styles.ltr;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
      {statusBar}
      <View style={[styles.hero, direction, { paddingTop: insets.top + 24 }]}>
        <Image source={logo} style={styles.logo} accessible={false} />
        <Text accessibilityRole="header" style={[styles.brand, fonts.extraBold, urdu && styles.urduTitle]}>
          {copy.brand}
        </Text>
        <Text style={[styles.tagline, fonts.regular, urdu && styles.urduBody]}>{copy.tagline}</Text>
      </View>

      <View style={[styles.content, direction]}>
        <Text accessibilityRole="header" style={[styles.headline, fonts.extraBold, urdu && styles.urduHeadline]}>
          {copy.headline}
        </Text>
        <Text style={[styles.description, fonts.regular, urdu && styles.urduDescription]}>
          {copy.description}
        </Text>
        <View style={styles.steps}>
          {copy.steps.map(({ number, label }) => (
            <View key={number} accessible accessibilityLabel={`${number}. ${label}`} style={styles.step}>
              <View style={styles.stepBadge}>
                <Text style={[styles.stepNumber, fonts.extraBold]}>{number}</Text>
              </View>
              <Text style={[styles.stepLabel, fonts.semibold, urdu && styles.urduStep]}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.footer, direction, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <PrimaryButton
          title={copy.createAccount}
          onPress={() => navigation.navigate('SignUp')}
          style={styles.primaryButton}
          textStyle={[styles.buttonText, fonts.bold, urdu && styles.urduBody]}
        />
        <PrimaryButton
          title={copy.signIn}
          onPress={() => navigation.navigate('SignIn')}
          secondary
          style={styles.secondaryButton}
          textStyle={[styles.buttonText, fonts.bold, urdu && styles.urduBody, styles.secondaryText]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${copy.languageStatus}. ${copy.chooseLanguage}`}
          onPress={() => setPickerOpen(true)}
          style={styles.languageButton}
        >
          <Text style={[styles.languageText, fonts.regular, urdu && styles.urduLanguage]}>
            {copy.languageStatus}{' · '}
            <Text style={[styles.languageLink, fonts.bold]}>{copy.change}</Text>
          </Text>
        </Pressable>
      </View>

      <LanguagePicker
        visible={pickerOpen}
        language={language}
        onClose={() => setPickerOpen(false)}
        onSelect={selectLanguage}
        fontsByLanguage={fontsLoaded ? fontStyles : {}}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.white },
  loading: { flex: 1, backgroundColor: palette.mint },
  page: { flexGrow: 1 },
  ltr: { direction: 'ltr' },
  rtl: { direction: 'rtl' },
  hero: {
    minHeight: 320,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: palette.mint,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 50,
  },
  logo: { width: 96, height: 96, marginBottom: 20 },
  brand: {
    color: palette.deepGreen,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -0.8,
    textAlign: 'center',
    includeFontPadding: false,
  },
  tagline: {
    color: palette.muted,
    fontSize: 15.5,
    lineHeight: 22,
    marginTop: 6,
    textAlign: 'center',
    includeFontPadding: false,
  },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 20 },
  headline: {
    color: palette.text,
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
    letterSpacing: -0.75,
    textAlign: 'left',
    includeFontPadding: false,
  },
  description: {
    color: palette.muted,
    fontSize: 17,
    lineHeight: 26,
    marginTop: 10,
    textAlign: 'left',
    includeFontPadding: false,
  },
  steps: { flexDirection: 'row', gap: 8, marginTop: 20 },
  step: {
    flex: 1,
    backgroundColor: palette.card,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  stepBadge: {
    minWidth: 26,
    minHeight: 26,
    borderRadius: 20,
    paddingHorizontal: 5,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.green,
  },
  stepNumber: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
    textAlign: 'center',
    includeFontPadding: false,
  },
  stepLabel: {
    color: palette.text,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 17,
    marginTop: 8,
    textAlign: 'left',
    includeFontPadding: false,
  },
  footer: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    marginTop: 'auto',
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  primaryButton: {
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: palette.green,
    marginVertical: 0,
    paddingVertical: 8,
  },
  secondaryButton: {
    minHeight: 58,
    borderRadius: 18,
    borderColor: palette.green,
    backgroundColor: palette.white,
    marginVertical: 0,
    marginTop: 12,
    paddingVertical: 8,
  },
  buttonText: { color: palette.white, fontSize: 18, lineHeight: 24, textAlign: 'center', includeFontPadding: false },
  secondaryText: { color: palette.green },
  languageButton: { alignSelf: 'center', minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  languageText: { color: palette.muted, fontSize: 14, lineHeight: 20, textAlign: 'center', includeFontPadding: false },
  languageLink: { color: palette.green, fontWeight: '700', textDecorationLine: 'underline' },
  urduTitle: { fontSize: 28, lineHeight: 56, letterSpacing: 0 },
  urduBody: { lineHeight: 34 },
  urduHeadline: { fontSize: 26, lineHeight: 52, textAlign: 'right', letterSpacing: 0 },
  urduDescription: { lineHeight: 36, textAlign: 'right' },
  urduStep: { lineHeight: 28, textAlign: 'right' },
  urduLanguage: { lineHeight: 32, writingDirection: 'rtl' },
});
