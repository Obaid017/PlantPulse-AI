import React, { useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, Text } from 'react-native';
import Brand from '../components/Brand';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout from '../components/ScreenLayout';
import TextField from '../components/TextField';
import colors from '../constants/colors';
import { useAuth } from '../context/AuthContext';
import { recoveryErrorMessage } from '../services/passwordRecovery';

export default function ResetPasswordScreen() {
  const { recovery, session, resetPassword, leaveRecovery, requestNewRecoveryLink } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { status } = recovery;

  async function handleSave() {
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setMessage('Use at least 8 characters with a letter and a number.');
      return;
    }
    if (password !== confirmation) {
      setMessage('The passwords do not match. Enter the same password twice.');
      return;
    }

    Keyboard.dismiss();
    setMessage('');
    setSaving(true);
    try {
      await resetPassword(password);
      setPassword('');
      setConfirmation('');
    } catch (error) {
      setMessage(recoveryErrorMessage(error, 'save'));
    } finally {
      setSaving(false);
    }
  }

  async function handleLeave() {
    setLeaving(true);
    await leaveRecovery();
  }

  const returnLabel = session ? 'Return to app' : 'Back to sign in';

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
      {status === 'ready' && (
        <>
          <Text accessibilityRole="header" style={styles.heading}>Choose a new password</Text>
          <Text style={styles.description}>Use at least 8 characters with a letter and a number.</Text>
          <TextField label="New password" value={password} onChangeText={setPassword} secureTextEntry />
          <TextField label="Confirm new password" value={confirmation} onChangeText={setConfirmation} secureTextEntry />
          {message !== '' && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}
          <PrimaryButton title="Save new password" onPress={handleSave} loading={saving} disabled={leaving} />
          <PrimaryButton title="Cancel" onPress={handleLeave} secondary disabled={saving} loading={leaving} />
        </>
      )}
      {status === 'complete' && (
        <>
          <Text accessibilityRole="header" style={styles.heading}>Password updated</Text>
          <Text accessibilityLiveRegion="polite" style={styles.description}>You can now sign in with your new password.</Text>
          <PrimaryButton title={returnLabel} onPress={handleLeave} loading={leaving} />
        </>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 27, marginBottom: 8 },
  description: { color: colors.muted, fontSize: 16, lineHeight: 24, marginBottom: 22 },
  error: { color: colors.red, fontSize: 15, lineHeight: 22, marginBottom: 8 },
  spinner: { alignSelf: 'flex-start', marginVertical: 16 },
});
