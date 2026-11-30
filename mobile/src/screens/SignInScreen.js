import React, { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import AuthScreen, { AuthField, AuthPasswordField, authStyles, useAuthFonts } from '../components/AuthScreen';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import authCopy from '../locales/auth';
import copy from '../locales/signIn';

export default function SignInScreen({ navigation }) {
  const { signIn } = useAuth();
  const fonts = useAuthFonts();
  const passwordInput = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSignIn() {
    if (busy) return;
    if (!email.trim() || !password) return Alert.alert(copy.missingDetails, copy.enterCredentials);
    setBusy(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      // Navigation switches automatically when Supabase returns a session.
    } catch (error) {
      Alert.alert(copy.unableToSignIn, error.message || copy.tryAgain);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthScreen
      navigation={navigation}
      title={copy.welcome}
      fonts={fonts}
      footerPrompt={copy.newToGroundnutGuard}
      footerLabel={authCopy.createAccount}
      onFooterPress={() => navigation.navigate('SignUp')}
    >
      <View style={styles.fields}>
        <AuthField
          label={authCopy.email}
          placeholder={authCopy.emailPlaceholder}
          value={email}
          onChangeText={setEmail}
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
          onChangeText={setPassword}
          autoComplete="current-password"
          fonts={fonts}
          returnKeyType="go"
          onSubmitEditing={handleSignIn}
        />
      </View>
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
