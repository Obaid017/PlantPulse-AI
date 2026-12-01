import React from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import copy from '../locales/welcome';
import { useAppFonts } from '../context/FontContext';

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

export default function WelcomeScreen({ navigation }) {
  const fonts = useAppFonts();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 720;

  const statusBar = isFocused && <StatusBar barStyle="dark-content" backgroundColor={palette.mint} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
      {statusBar}
      <View
        style={[
          styles.hero,
          compact && styles.compactHero,
          { paddingTop: insets.top + (compact ? 16 : 24) },
        ]}
      >
        <Image
          source={logo}
          style={[styles.logo, compact && styles.compactLogo]}
          accessible={false}
        />
        <Text accessibilityRole="header" style={[styles.brand, fonts.extraBold]}>
          {copy.brand}
        </Text>
        <Text style={[styles.tagline, fonts.regular]}>{copy.tagline}</Text>
      </View>

      <View style={[styles.content, compact && styles.compactColumn]}>
        <Text accessibilityRole="header" style={[styles.headline, fonts.extraBold]}>
          {copy.headline}
        </Text>
        <Text style={[styles.description, fonts.regular]}>
          {copy.description}
        </Text>
        <View style={styles.steps}>
          {copy.steps.map(({ number, label }) => (
            <View
              key={number}
              accessible
              accessibilityLabel={`${number}. ${label}`}
              style={[styles.step, compact && styles.compactStep]}
            >
              <View style={styles.stepBadge}>
                <Text style={[styles.stepNumber, fonts.extraBold]}>{number}</Text>
              </View>
              <Text style={[styles.stepLabel, fonts.semibold]}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[
        styles.footer, compact && styles.compactColumn,
        { paddingBottom: insets.bottom + 12 },
      ]}>
        <PrimaryButton
          title={copy.createAccount}
          onPress={() => navigation.navigate('SignUp')}
          style={styles.primaryButton}
          textStyle={[styles.buttonText, fonts.bold]}
        />
        <PrimaryButton
          title={copy.signIn}
          onPress={() => navigation.navigate('SignIn')}
          secondary
          style={styles.secondaryButton}
          textStyle={[styles.buttonText, fonts.bold, styles.secondaryText]}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.white },
  page: { flexGrow: 1 },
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
  compactHero: { minHeight: 0, paddingBottom: 28 },
  logo: { width: 96, height: 96, marginBottom: 20 },
  compactLogo: { width: 76, height: 76, marginBottom: 12 },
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
  compactColumn: { paddingHorizontal: 16 },
  headline: {
    color: palette.text,
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 38,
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
  steps: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'stretch', gap: 8, marginTop: 20 },
  step: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    backgroundColor: palette.card,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  compactStep: { paddingHorizontal: 8 },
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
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
});
