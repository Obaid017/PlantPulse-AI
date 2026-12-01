import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AuthScreen, { AuthField, AuthPasswordField, authStyles } from '../components/AuthScreen';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { useAppFonts } from '../context/FontContext';
import authCopy from '../locales/auth';
import copy from '../locales/signIn';

function signInError(error, copy) {
  if (error?.code === 'invalid_credentials') return copy.invalidCredentials;
  if (error?.code === 'email_not_confirmed') return copy.emailNotConfirmed;
  if (error?.status === 429 || error?.code === 'over_request_rate_limit') return copy.rateLimit;
  if (error?.name === 'AuthRetryableFetchError' || error instanceof TypeError) return copy.networkError;
  return copy.tryAgain;
}

export default function SignInScreen({ navigation }) {
  const { signIn } = useAuth();
  const fonts = useAppFonts();
  const passwordInput = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function updateField(setValue, value) {
    setValue(value);
    setError(null);
  }

  async function handleSignIn() {
    if (busy) return;
    if (!email.trim() || !password) {
      setError(copy.enterCredentials);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      // Navigation switches automatically when Supabase returns a session.
    } catch (signInFailure) {
      setError(signInError(signInFailure, copy));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthScreen
      navigation={navigation}
      title={copy.welcome}
      fonts={fonts}
      credentialsForm
      footerPrompt={copy.newToGroundnutGuard}
      footerLabel={authCopy.createAccount}
      onFooterPress={() => navigation.navigate('SignUp')}
    >
      <View style={styles.fields}>
        <AuthField
          credentialsForm
          label={authCopy.email}
          placeholder={authCopy.emailPlaceholder}
          value={email}
          onChangeText={(value) => updateField(setEmail, value)}
          keyboardType="email-address"
          autoComplete="email"
          fonts={fonts}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
        />
        <AuthPasswordField
          placeholder={copy.passwordPlaceholder}
          inputRef={passwordInput}
          value={password}
          onChangeText={(value) => updateField(setPassword, value)}
          autoComplete="current-password"
          fonts={fonts}
          returnKeyType="go"
          onSubmitEditing={handleSignIn}
        />
      </View>
      {error && (
        <Text accessibilityLiveRegion="polite" style={[authStyles.error, fonts.regular]}>
          {error}
        </Text>
      )}
      <Pressable
        accessibilityRole="link"
        disabled={busy}
        onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}
        style={styles.forgotPassword}
      >
        <Text style={[authStyles.link, fonts.bold]}>{copy.forgotPassword}</Text>
      </Pressable>
      <PrimaryButton
        title={authCopy.signIn}
        onPress={handleSignIn}
        loading={busy}
        style={authStyles.submit}
        textStyle={[authStyles.submitText, fonts.bold]}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 19 },
  forgotPassword: { alignSelf: 'flex-end', marginTop: 10, minHeight: 44, justifyContent: 'center' },
});
