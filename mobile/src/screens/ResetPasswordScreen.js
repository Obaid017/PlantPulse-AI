import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthScreen, { AuthConfirmation, AuthPasswordField, authColors, authStyles } from '../components/AuthScreen';
import Brand from '../components/Brand';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout from '../components/ScreenLayout';
import colors from '../constants/colors';
import { useAuth } from '../context/AuthContext';
import { useAppFonts } from '../context/FontContext';
import translations, { urduSaveErrors } from '../locales/resetPassword';
import { recoveryErrorMessage } from '../services/passwordRecovery';

const savedLanguageKey = '@groundnut-guard/language';

export default function ResetPasswordScreen({ navigation }) {
  const { recovery, session, resetPassword, leaveRecovery, requestNewRecoveryLink } = useAuth();
  const fonts = useAppFonts();
  const { bottom } = useSafeAreaInsets();
  const confirmationInput = useRef(null);
  const [urdu, setUrdu] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { status } = recovery;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(savedLanguageKey).then((language) => {
      if (active) setUrdu(language === 'ur');
    }).catch(() => {
      // English remains available when a language preference cannot be read.
    });
    return () => { active = false; };
  }, []);

  async function handleSave() {
    if (saving || leaving) return;
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setMessage({ key: 'requirements' });
      return;
    }
    if (password !== confirmation) {
      setMessage({ key: 'mismatch' });
      return;
    }

    Keyboard.dismiss();
    setMessage(null);
    setSaving(true);
    try {
      await resetPassword(password);
      setPassword('');
      setConfirmation('');
    } catch (error) {
      setMessage({ saveError: recoveryErrorMessage(error, 'save') });
    } finally {
      setSaving(false);
    }
  }

  async function handleLeave() {
    if (saving || leaving) return;
    setLeaving(true);
    await leaveRecovery();
  }

  if (status === 'ready' || status === 'complete') {
    const copy = urdu ? translations.ur : translations.en;
    const complete = status === 'complete';
    const returnLabel = session ? copy.returnToApp : copy.backToSignIn;
    const formMessage = message?.saveError
      ? (urdu ? urduSaveErrors[message.saveError] || copy.saveFailed : message.saveError)
      : copy[message?.key];
    const buttonText = [authStyles.submitText, fonts.bold, urdu && authStyles.rtlCenteredText];

    return (
      <AuthScreen
        key={status}
        navigation={navigation}
        title={complete ? copy.successTitle : copy.title}
        description={complete ? undefined : copy.requirements}
        titleStyle={authStyles.recoveryTitle}
        fonts={fonts}
        rtl={urdu}
        onBack={handleLeave}
        backLabel={copy.back}
        backDisabled={saving || leaving}
        contentContainerStyle={{ paddingBottom: bottom }}
      >
        {complete ? (
          <AuthConfirmation
            icon="checkmark-circle-outline"
            help={copy.successHelp}
            buttonLabel={returnLabel}
            onPress={handleLeave}
            loading={leaving}
            fonts={fonts}
            rtl={urdu}
          />
        ) : (
          <View style={styles.resetForm}>
            <View style={styles.fields}>
              <AuthPasswordField
                label={copy.passwordLabel}
                placeholder={copy.passwordPlaceholder}
                visibilityCopy={copy.visibility}
                value={password}
                onChangeText={setPassword}
                autoComplete="new-password"
                editable={!saving && !leaving}
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => confirmationInput.current?.focus()}
                fonts={fonts}
                rtl={urdu}
              />
              <AuthPasswordField
                label={copy.confirmLabel}
                placeholder={copy.confirmPlaceholder}
                visibilityCopy={copy.visibility}
                inputRef={confirmationInput}
                value={confirmation}
                onChangeText={setConfirmation}
                autoComplete="new-password"
                editable={!saving && !leaving}
                returnKeyType="go"
                onSubmitEditing={handleSave}
                fonts={fonts}
                rtl={urdu}
              />
            </View>
            {formMessage && (
              <Text accessibilityLiveRegion="polite" style={[authStyles.error, fonts.regular, urdu && authStyles.rtlText]}>
                {formMessage}
              </Text>
            )}
            <View style={styles.actions}>
              <PrimaryButton
                title={copy.save}
                onPress={handleSave}
                loading={saving}
                disabled={leaving}
                style={authStyles.submit}
                textStyle={buttonText}
              />
              <PrimaryButton
                title={copy.cancel}
                onPress={handleLeave}
                secondary
                disabled={saving}
                loading={leaving}
                style={styles.cancel}
                textStyle={[buttonText, styles.cancelText]}
              />
            </View>
          </View>
        )}
      </AuthScreen>
    );
  }

  const returnLabel = session ? translations.en.returnToApp : translations.en.backToSignIn;

  return (
    <ScreenLayout>
      <Brand small />
      {status === 'verifying' && (
        <>
          <Text accessibilityRole="header" style={styles.heading}>Checking your reset link</Text>
          <ActivityIndicator color={colors.green} size="large" style={styles.spinner} />
        </>
      )}
      {status === 'failed' && (
        <>
          <Text accessibilityRole="header" style={styles.heading}>Reset link unavailable</Text>
          <Text accessibilityLiveRegion="polite" style={styles.description}>{recovery.message}</Text>
          <PrimaryButton title="Get a new reset link" onPress={requestNewRecoveryLink} />
          <PrimaryButton title={returnLabel} onPress={handleLeave} secondary loading={leaving} />
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 27, marginBottom: 8 },
  description: { color: colors.muted, fontSize: 16, lineHeight: 24, marginBottom: 22 },
  spinner: { alignSelf: 'flex-start', marginVertical: 16 },
  resetForm: { paddingBottom: 24 },
  fields: { gap: 16 },
  actions: { gap: 12, marginTop: 14 },
  cancel: { minHeight: 58, marginVertical: 0, borderRadius: 18, borderColor: authColors.green, paddingVertical: 8 },
  cancelText: { color: authColors.green },
});
