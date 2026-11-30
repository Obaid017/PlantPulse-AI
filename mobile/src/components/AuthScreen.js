import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '../context/LanguageContext';
import { authTranslations } from '../locales/auth';

const logo = require('../assets/welcome-mark.png');

export const authColors = {
  green: '#16803C',
  deepGreen: '#123B25',
  mint: '#E6F4EA',
  white: '#FFFFFF',
  border: '#DAE4DC',
  text: '#1A2B20',
  muted: '#4A5C50',
  placeholder: '#767676',
  error: '#B3261E',
};

export function AuthField({ label, fonts, error, action, inputRef, onBlur, credentialsForm, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  const { urdu, englishFonts } = useLanguage();
  const email = inputProps.keyboardType === 'email-address';
  const urduInput = urdu && !email && (!inputProps.value || /\p{Script=Arabic}/u.test(inputProps.value));
  const urduTextStyle = urdu && (credentialsForm ? authStyles.urduText : styles.urduText);

  return (
    <View>
      <Text style={[styles.label, fonts.semibold, urduTextStyle]}>{label}</Text>
      <View>
        {focused && <View pointerEvents="none" style={styles.focusRing} />}
        <View style={[
          styles.inputFrame, urdu && action && styles.urduPasswordRow,
          focused && styles.focusedInput, error && styles.invalidInput,
        ]}>
          <TextInput
            ref={inputRef}
            accessibilityLabel={label}
            placeholderTextColor={authColors.placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            style={[
              styles.input, urduInput ? fonts.regular : englishFonts.regular,
              urdu && (urduInput ? styles.urduInput : styles.rtlLatinInput),
              credentialsForm && email && styles.emailInput,
            ]}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            {...inputProps}
          />
          {action}
        </View>
      </View>
      {error && <Text accessibilityLiveRegion="polite" style={[authStyles.error, fonts.regular, urduTextStyle]}>{error}</Text>}
    </View>
  );
}

export function AuthPasswordField({ fonts, placeholder, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const { language, urdu } = useLanguage();
  const { width, fontScale } = useWindowDimensions();
  const copy = authTranslations[language];
  const compactPlaceholder = !urdu && width / fontScale < 300;

  return (
    <AuthField
      label={copy.password}
      fonts={fonts}
      credentialsForm
      placeholder={compactPlaceholder ? copy.password : placeholder}
      secureTextEntry={!visible}
      action={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? copy.hidePassword : copy.showPassword}
          onPress={() => setVisible((current) => !current)}
          style={[styles.passwordToggle, urdu && styles.urduPasswordToggle]}
        >
          <Text style={[authStyles.link, fonts.bold, urdu && authStyles.urduButtonText]}>{visible ? copy.hide : copy.show}</Text>
        </Pressable>
      }
      {...inputProps}
    />
  );
}

export default function AuthScreen({
  navigation,
  title,
  description,
  titleStyle,
  fonts,
  compact = false,
  credentialsForm = false,
  onBack,
  backLabel,
  footerPrompt,
  footerLabel,
  onFooterPress,
  footerDisabled,
  children,
}) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { language, urdu: rtl, englishFonts } = useLanguage();
  const copy = authTranslations[language];
  const urduCredentials = rtl && credentialsForm;
  const footerTextStyle = rtl && (credentialsForm ? styles.urduFooterText : styles.urduText);
  const footerPadding = credentialsForm ? insets.bottom + (compact ? 14 : 18) : Math.max(compact ? 18 : 22, insets.bottom);

  function handleBack() {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Welcome');
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.page, rtl && styles.rtl]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {isFocused && <StatusBar barStyle="dark-content" backgroundColor={authColors.mint} />}
      <View style={[
        styles.hero, compact && styles.compactHero, description && styles.heroWithDescription,
        { paddingTop: Math.max(compact ? 44 : 48, insets.top + 12) },
      ]}>
        <View style={[styles.column, styles.header, credentialsForm && styles.leftToRightHeader]}>
          <Pressable accessibilityRole="button" accessibilityLabel={backLabel || copy.back} onPress={onBack || handleBack} style={styles.back}>
            <Ionicons name={rtl && !credentialsForm ? 'chevron-forward' : 'chevron-back'} size={24} color={authColors.deepGreen} />
          </Pressable>
          <View style={styles.brand}>
            <Image source={logo} style={styles.logo} accessible={false} />
            <Text style={[styles.brandName, englishFonts.extraBold]}>
              {copy.brand}
            </Text>
          </View>
        </View>
        <Text accessibilityRole="header" style={[
          styles.column, styles.title, compact && styles.compactTitle, fonts.extraBold, titleStyle, rtl && styles.urduTitle,
          urduCredentials && styles.urduCredentialsTitle,
        ]}>
          {title}
        </Text>
        {description && (
          <Text style={[styles.column, styles.description, fonts.regular, rtl && styles.urduText]}>{description}</Text>
        )}
      </View>

      <View style={[styles.column, styles.form, compact && styles.compactForm]}>{children}</View>

      {footerLabel && (
        <View style={[styles.column, styles.footer, urduCredentials && styles.rtl, { paddingBottom: footerPadding }]}>
          {footerPrompt && <Text style={[styles.footerPrompt, fonts.regular, footerTextStyle]}>{footerPrompt}</Text>}
          <Pressable accessibilityRole="link" onPress={onFooterPress} disabled={footerDisabled}
            style={[styles.footerAction, urduCredentials && styles.wrappingFooterAction]}>
            <Text style={[authStyles.link, styles.footerLink, fonts.bold, footerTextStyle]}>{footerLabel}</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

export const authStyles = StyleSheet.create({
  link: { color: authColors.green, fontSize: 16, fontWeight: '700', lineHeight: 22, includeFontPadding: false },
  submit: {
    minHeight: 58,
    marginVertical: 0,
    marginTop: 6,
    borderRadius: 18,
    paddingVertical: 8,
    backgroundColor: authColors.green,
  },
  submitText: { fontSize: 18, lineHeight: 24, textAlign: 'center', includeFontPadding: false },
  urduText: { lineHeight: 40, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: true },
  urduButtonText: { lineHeight: 45, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: true },
  error: { marginTop: 6, color: authColors.error, fontSize: 14, lineHeight: 20 },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: authColors.white },
  page: { flexGrow: 1, direction: 'ltr' },
  rtl: { direction: 'rtl' },
  column: { width: '100%', maxWidth: 540, alignSelf: 'center' },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 47,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: authColors.mint,
  },
  compactHero: { paddingBottom: 55 },
  heroWithDescription: { paddingBottom: 34 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  leftToRightHeader: { direction: 'ltr' },
  back: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: authColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: 10 },
  logo: { width: 46, height: 46 },
  brandName: {
    flexShrink: 1,
    color: authColors.deepGreen,
    fontSize: 21.5,
    fontWeight: '800',
    lineHeight: 28,
    letterSpacing: -0.55,
    writingDirection: 'ltr',
    includeFontPadding: false,
  },
  title: {
    marginTop: 24,
    color: authColors.deepGreen,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -0.8,
    includeFontPadding: false,
  },
  compactTitle: { marginTop: 20 },
  description: {
    marginTop: 6, color: authColors.muted, fontSize: 16, lineHeight: 23, includeFontPadding: false,
  },
  urduTitle: { lineHeight: 47, letterSpacing: 0, textAlign: 'right', writingDirection: 'rtl' },
  urduCredentialsTitle: { fontSize: 28, lineHeight: 70, paddingVertical: 2, includeFontPadding: true },
  urduText: { lineHeight: 31, letterSpacing: 0, textAlign: 'right', writingDirection: 'rtl' },
  form: { paddingHorizontal: 24, paddingTop: 28 },
  compactForm: { paddingTop: 24 },
  label: {
    marginBottom: 4,
    color: authColors.text,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    includeFontPadding: false,
  },
  focusRing: {
    position: 'absolute',
    top: -4,
    right: -4,
    bottom: -4,
    left: -4,
    borderRadius: 20,
    backgroundColor: authColors.mint,
  },
  inputFrame: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: authColors.border,
    backgroundColor: authColors.white,
  },
  urduPasswordRow: { direction: 'ltr', flexDirection: 'row-reverse' },
  focusedInput: { borderColor: authColors.green },
  invalidInput: { borderColor: authColors.error },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 55,
    paddingHorizontal: 18,
    paddingVertical: 14,
    color: authColors.text,
    fontSize: 18,
    lineHeight: 24,
    includeFontPadding: false,
  },
  emailInput: { direction: 'ltr', textAlign: 'left', writingDirection: 'ltr' },
  rtlLatinInput: { direction: 'ltr', textAlign: 'right', writingDirection: 'ltr' },
  urduInput: {
    direction: 'rtl', textAlign: 'right', writingDirection: 'rtl', fontSize: 16, lineHeight: 41,
    paddingHorizontal: 14, paddingVertical: 7, includeFontPadding: true,
  },
  passwordToggle: {
    minWidth: 44,
    minHeight: 44,
    marginEnd: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urduPasswordToggle: { marginStart: 12, marginEnd: 0, maxWidth: '40%', paddingHorizontal: 4, flexShrink: 1 },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
    marginTop: 'auto',
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  footerPrompt: { color: authColors.muted, fontSize: 15, lineHeight: 22, includeFontPadding: false },
  footerAction: { minHeight: 44, justifyContent: 'center' },
  wrappingFooterAction: { maxWidth: '100%' },
  footerLink: { fontSize: 15.5, letterSpacing: -0.2, textDecorationLine: 'underline' },
  urduFooterText: {
    lineHeight: 40, letterSpacing: 0, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: true, maxWidth: '100%',
  },
});
