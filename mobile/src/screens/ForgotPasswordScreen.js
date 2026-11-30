import React, { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthScreen, { AuthField, authColors, authStyles } from '../components/AuthScreen';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import authCopy from '../locales/auth';
import translations from '../locales/forgotPassword';
import { useLanguage } from '../context/LanguageContext';
import { recoveryErrorMessage, sendPasswordReset } from '../services/passwordRecovery';

const requestErrorKeys = new Map([
  [translations.en.invalidEmail, 'invalidEmail'],
  [translations.en.rateLimit, 'rateLimit'],
  [translations.en.networkError, 'networkError'],
]);

export default function ForgotPasswordScreen({ navigation, route }) {
  const { recovery, session, leaveRecovery } = useAuth();
  const { language, urdu: rtl, fonts } = useLanguage();
  const [email, setEmail] = useState(route.params?.email || '');
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [requestError, setRequestError] = useState(null);
  const submitLocked = useRef(false);

  const copy = translations[language];
  const address = email.trim().toLowerCase();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
  const validationError = address ? copy.invalidEmail : copy.requiredEmail;
  const emailError = touched && !validEmail ? validationError : copy[requestError];
  const backLabel = session ? copy.returnToApp : copy.backToSignIn;

  function returnToAuth() {
    if (recovery) return leaveRecovery();
    if (navigation.canGoBack()) return navigation.goBack();
    navigation.navigate(session ? 'MainTabs' : 'SignIn');
  }

  async function handleSend() {
    if (submitLocked.current) return;
    if (!validEmail) {
      setTouched(true);
      return;
    }

    submitLocked.current = true;
    Keyboard.dismiss();
    setBusy(true);
    setRequestError(null);
    try {
      await sendPasswordReset(address);
      setSent(true);
    } catch (error) {
      const message = recoveryErrorMessage(error, 'request');
      setRequestError(requestErrorKeys.get(message) || 'requestFailed');
      submitLocked.current = false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthScreen
      navigation={navigation}
      title={sent ? copy.successTitle : copy.title}
      description={sent ? copy.successDescription : copy.description}
      titleStyle={styles.title}
      fonts={fonts}
      onBack={returnToAuth}
      backLabel={copy.back}
      footerLabel={sent ? null : backLabel}
      onFooterPress={returnToAuth}
      footerDisabled={busy}
    >
      {sent ? (
        <View style={styles.confirmation}>
          <View style={styles.mailTile}>
            <Ionicons name="mail-outline" size={26} color={authColors.green} />
          </View>
          <Text accessibilityLiveRegion="polite" style={[styles.confirmationHelp, fonts.regular, rtl && styles.urduText]}>
            {copy.successHelp}
          </Text>
          <PrimaryButton
            title={backLabel}
            onPress={returnToAuth}
            style={[authStyles.submit, styles.confirmButton]}
            textStyle={[authStyles.submitText, fonts.bold, rtl && styles.urduText]}
          />
        </View>
      ) : (
        <>
          <AuthField
            label={copy.email}
            placeholder={authCopy.emailPlaceholder}
            value={email}
            onChangeText={(value) => { setEmail(value); setRequestError(null); }}
            onBlur={() => setTouched(true)}
            error={emailError}
            keyboardType="email-address"
            autoComplete="email"
            editable={!busy}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            fonts={fonts}
          />
          <PrimaryButton
            title={copy.send}
            onPress={handleSend}
            loading={busy}
            style={[authStyles.submit, styles.sendButton]}
            textStyle={[authStyles.submitText, fonts.bold, rtl && styles.urduText]}
          />
          <View style={styles.stepsCard}>
            <Text accessibilityRole="header" style={[styles.stepsTitle, fonts.bold, rtl && styles.urduText]}>
              {copy.stepsTitle}
            </Text>
            {copy.steps.map(([number, step]) => (
              <View key={number} style={styles.step}>
                <View style={styles.stepBadge}>
                  <Text style={[styles.number, fonts.extraBold, rtl && styles.urduNumber]}>{number}</Text>
                </View>
                <Text style={[styles.stepText, fonts.regular, rtl && styles.urduText]}>{step}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 36, letterSpacing: -0.65 },
  sendButton: { marginTop: 20 },
  stepsCard: { marginTop: 27, marginBottom: 14, padding: 18, gap: 13, borderRadius: 20, backgroundColor: '#F4F8F5' },
  stepsTitle: { color: authColors.text, fontSize: 16, lineHeight: 21, fontWeight: '700', includeFontPadding: false },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepBadge: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: authColors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  number: { color: authColors.green, fontSize: 14, fontWeight: '800', lineHeight: 18, includeFontPadding: false },
  stepText: { flex: 1, color: '#34483D', fontSize: 16, lineHeight: 22, includeFontPadding: false },
  confirmation: { alignItems: 'center', gap: 14, paddingBottom: 24 },
  mailTile: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: authColors.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  confirmationHelp: { color: authColors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  confirmButton: { alignSelf: 'stretch' },
  urduText: { lineHeight: 32, writingDirection: 'rtl' },
  urduNumber: { lineHeight: 26 },
});
