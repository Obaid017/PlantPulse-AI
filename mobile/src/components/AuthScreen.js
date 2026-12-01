import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from './PrimaryButton';
import copy from '../locales/auth';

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

export function AuthField({ label, fonts, error, action, inputRef, onBlur, credentialsForm, rtl = false, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  const email = inputProps.keyboardType === 'email-address';

  return (
    <View>
      <Text style={[styles.label, fonts.semibold, rtl && authStyles.rtlText]}>{label}</Text>
      <View>
        {focused && <View pointerEvents="none" style={styles.focusRing} />}
        <View style={[
          styles.inputFrame,
          focused && styles.focusedInput,
          error && styles.invalidInput,
        ]}>
          <TextInput
            ref={inputRef}
            accessibilityLabel={label}
            placeholderTextColor={authColors.placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            style={[
              styles.input,
              fonts.regular,
              credentialsForm && email && styles.ltrInput,
              rtl && authStyles.rtlText,
              rtl && inputProps.value && styles.ltrInput,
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
      {error && (
        <Text accessibilityLiveRegion="polite" style={[authStyles.error, fonts.regular, rtl && authStyles.rtlText]}>
          {error}
        </Text>
      )}
    </View>
  );
}

export function AuthPasswordField({ fonts, label = copy.password, placeholder, visibilityCopy = copy, rtl = false, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const compactPlaceholder = width / fontScale < 300;

  return (
    <AuthField
      label={label}
      fonts={fonts}
      credentialsForm
      rtl={rtl}
      placeholder={compactPlaceholder ? visibilityCopy.password : placeholder}
      secureTextEntry={!visible}
      action={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? visibilityCopy.hidePassword : visibilityCopy.showPassword}
          onPress={() => setVisible((current) => !current)}
          style={styles.passwordToggle}
        >
          <Text style={[authStyles.link, fonts.bold, rtl && authStyles.rtlText]}>
            {visible ? visibilityCopy.hide : visibilityCopy.show}
          </Text>
        </Pressable>
      }
      {...inputProps}
    />
  );
}

export function AuthConfirmation({ icon, help, buttonLabel, onPress, fonts, rtl = false, loading = false }) {
  return (
    <View style={styles.confirmation}>
      <View style={styles.confirmationIcon}>
        <Ionicons name={icon} size={26} color={authColors.green} accessible={false} />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={[styles.confirmationHelp, fonts.regular, rtl && authStyles.rtlCenteredText]}
      >
        {help}
      </Text>
      <PrimaryButton
        title={buttonLabel}
        onPress={onPress}
        loading={loading}
        style={[authStyles.submit, styles.confirmButton]}
        textStyle={[authStyles.submitText, fonts.bold, rtl && authStyles.rtlCenteredText]}
      />
    </View>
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
  rtl = false,
  onBack,
  backLabel,
  backDisabled = false,
  contentContainerStyle,
  footerPrompt,
  footerLabel,
  onFooterPress,
  footerDisabled,
  children,
}) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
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
      contentContainerStyle={[styles.page, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {isFocused && <StatusBar barStyle="dark-content" backgroundColor={authColors.mint} />}
      <View style={[
        styles.hero, compact && styles.compactHero, description && styles.heroWithDescription,
        { paddingTop: Math.max(compact ? 44 : 48, insets.top + 12) },
      ]}>
        <View style={[styles.column, styles.header]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={backLabel || copy.back}
            onPress={onBack || handleBack}
            disabled={backDisabled}
            style={styles.back}
          >
            <Ionicons name="chevron-back" size={24} color={authColors.deepGreen} />
          </Pressable>
          <View style={styles.brand}>
            <Image source={logo} style={styles.logo} accessible={false} />
            <Text style={[styles.brandName, fonts.extraBold]}>
              {copy.brand}
            </Text>
          </View>
        </View>
        <Text accessibilityRole="header" style={[
          styles.column,
          styles.title,
          compact && styles.compactTitle,
          fonts.extraBold,
          titleStyle,
          rtl && styles.rtlTitle,
        ]}>
          {title}
        </Text>
        {description && (
          <Text style={[styles.column, styles.description, fonts.regular, rtl && authStyles.rtlText]}>
            {description}
          </Text>
        )}
      </View>

      <View style={[styles.column, styles.form, compact && styles.compactForm]}>{children}</View>

      {footerLabel && (
        <View style={[styles.column, styles.footer, { paddingBottom: footerPadding }]}>
          {footerPrompt && <Text style={[styles.footerPrompt, fonts.regular]}>{footerPrompt}</Text>}
          <Pressable accessibilityRole="link" onPress={onFooterPress} disabled={footerDisabled}
            style={styles.footerAction}>
            <Text style={[authStyles.link, styles.footerLink, fonts.bold]}>{footerLabel}</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

export const authStyles = StyleSheet.create({
  recoveryTitle: { fontSize: 28, lineHeight: 36, letterSpacing: -0.65 },
  rtlText: { writingDirection: 'rtl', textAlign: 'right', includeFontPadding: true, lineHeight: 28 },
  rtlCenteredText: { writingDirection: 'rtl', textAlign: 'center', includeFontPadding: true, lineHeight: 28 },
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
  error: { marginTop: 6, color: authColors.error, fontSize: 14, lineHeight: 20 },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: authColors.white },
  page: { flexGrow: 1, direction: 'ltr' },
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
  rtlTitle: { writingDirection: 'rtl', textAlign: 'right', includeFontPadding: true, lineHeight: 44, letterSpacing: 0 },
  description: {
    marginTop: 6, color: authColors.muted, fontSize: 16, lineHeight: 23, includeFontPadding: false,
  },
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
  ltrInput: { direction: 'ltr', textAlign: 'left', writingDirection: 'ltr' },
  passwordToggle: {
    minWidth: 44,
    minHeight: 44,
    marginEnd: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  footerLink: { fontSize: 15.5, letterSpacing: -0.2, textDecorationLine: 'underline' },
  confirmation: { alignItems: 'center', gap: 14, paddingBottom: 24 },
  confirmationIcon: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: authColors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  confirmationHelp: { color: authColors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  confirmButton: { alignSelf: 'stretch' },
});
