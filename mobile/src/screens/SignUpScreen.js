import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthScreen, { AuthField, AuthPasswordField, authColors, authStyles } from '../components/AuthScreen';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { authTranslations } from '../locales/auth';
import translations from '../locales/signUp';

function signUpError(error, copy) {
  switch (error?.code) {
    case 'email_exists':
    case 'user_already_exists':
      return { field: 'email', message: copy.existingAccount };
    case 'email_address_invalid':
      return { field: 'email', message: copy.invalidEmail };
    case 'weak_password':
      return { field: 'password', message: copy.weakPassword };
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return { field: 'form', message: copy.tooManyAttempts };
    default:
      return { field: 'form', message: error?.status === 429 ? copy.tooManyAttempts : copy.signUpFailed };
  }
}

function PasswordRequirement({ met, label, status, font, urdu }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}. ${status}`}
      style={[styles.requirement, urdu && styles.urduRequirement]}
    >
      <View style={[styles.checkCircle, met && styles.checkedCircle]}>
        {met && <Ionicons name="checkmark" size={13} color={authColors.white} />}
      </View>
      <Text style={[styles.requirementText, font, urdu && authStyles.urduText]}>{label}</Text>
    </View>
  );
}

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const { language, fonts, urdu } = useLanguage();
  const authCopy = authTranslations[language];
  const copy = translations[language];
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const signingUp = useRef(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const hasName = Boolean(name.trim());
  const cleanEmail = email.trim().toLowerCase();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
  const meetsLength = password.length >= 8;
  const meetsComposition = /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const validPassword = meetsLength && meetsComposition;
  const hasFieldError = serverError?.field === 'email' || serverError?.field === 'password';
  const formValid = hasName && validEmail && validPassword && !hasFieldError;

  function markTouched(field) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  function updateField(field, setValue, value) {
    setValue(value);
    setServerError((current) => current?.field === field || current?.field === 'form' ? null : current);
  }

  function goToSignIn() {
    navigation.navigate('SignIn');
  }

  async function handleSignUp() {
    if (!formValid || signingUp.current) return;

    signingUp.current = true;
    setBusy(true);
    setServerError(null);
    try {
      const data = await signUp(name, cleanEmail, password);

      if (!data.session) {
        Alert.alert(copy.checkEmail, copy.confirmationSent, [{ text: copy.ok, onPress: goToSignIn }]);
      }
      // A session switches the navigator to the signed-in app.
    } catch (error) {
      setServerError(signUpError(error, copy));
    } finally {
      signingUp.current = false;
      setBusy(false);
    }
  }

  const nameError = touched.name && !hasName ? copy.requiredName : null;
  const emailError = touched.email && !validEmail ? (cleanEmail ? copy.invalidEmail : copy.requiredEmail) : null;
  const passwordError = touched.password && !validPassword ? (password ? copy.invalidPassword : copy.requiredPassword) : null;

  return (
    <AuthScreen
      navigation={navigation}
      title={copy.title}
      fonts={fonts}
      compact
      credentialsForm
      footerPrompt={copy.alreadyHaveAccount}
      footerLabel={authCopy.signIn}
      onFooterPress={goToSignIn}
    >
      <View style={styles.fields}>
        <AuthField
          credentialsForm
          label={copy.name}
          placeholder={copy.namePlaceholder}
          value={name}
          onChangeText={(value) => updateField('name', setName, value)}
          onBlur={() => markTouched('name')}
          autoComplete="name"
          fonts={fonts}
          editable={!busy}
          error={nameError}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => emailInput.current?.focus()}
        />
        <AuthField
          credentialsForm
          label={authCopy.email}
          placeholder={authCopy.emailPlaceholder}
          inputRef={emailInput}
          value={email}
          onChangeText={(value) => updateField('email', setEmail, value)}
          onBlur={() => markTouched('email')}
          keyboardType="email-address"
          autoComplete="email"
          fonts={fonts}
          editable={!busy}
          error={serverError?.field === 'email' ? serverError.message : emailError}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
        />
        <AuthPasswordField
          placeholder={copy.passwordPlaceholder}
          inputRef={passwordInput}
          value={password}
          onChangeText={(value) => updateField('password', setPassword, value)}
          onBlur={() => markTouched('password')}
          autoComplete="new-password"
          fonts={fonts}
          editable={!busy}
          error={serverError?.field === 'password' ? serverError.message : passwordError}
          returnKeyType="go"
          onSubmitEditing={handleSignUp}
        />
      </View>
      <View style={styles.checklist}>
        <PasswordRequirement
          met={meetsLength} label={copy.lengthRequirement} status={meetsLength ? copy.requirementMet : copy.requirementUnmet}
          font={fonts.regular} urdu={urdu}
        />
        <PasswordRequirement
          met={meetsComposition} label={copy.compositionRequirement} status={meetsComposition ? copy.requirementMet : copy.requirementUnmet}
          font={fonts.regular} urdu={urdu}
        />
      </View>
      {serverError?.field === 'form' && (
        <Text accessibilityLiveRegion="polite" style={[authStyles.error, fonts.regular, urdu && authStyles.urduText]}>{serverError.message}</Text>
      )}
      <PrimaryButton
        title={authCopy.createAccount}
        onPress={handleSignUp}
        disabled={!formValid}
        loading={busy}
        style={[authStyles.submit, styles.submit]}
        textStyle={[authStyles.submitText, fonts.bold, urdu && authStyles.urduButtonText]}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 16 },
  checklist: { marginTop: 13, gap: 2 },
  requirement: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: 10 },
  urduRequirement: { direction: 'rtl' },
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#A0AFA4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedCircle: { borderColor: authColors.green, backgroundColor: authColors.green },
  requirementText: {
    flexShrink: 1,
    color: authColors.muted,
    fontSize: 14,
    lineHeight: 22,
    includeFontPadding: false,
  },
  submit: { marginTop: 18 },
});
