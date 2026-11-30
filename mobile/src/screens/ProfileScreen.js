import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import appConfig from '../../app.json';
import MainHeader, { getFirstName } from '../components/MainHeader';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import translations from '../locales/profile';
import { getSavedScanCount } from '../services/scanHistoryService';

const palette = {
  background: '#F4F8F5',
  white: '#FFFFFF',
  border: '#E3EAE4',
  mint: '#E6F4EA',
  green: '#16803C',
  text: '#1A2B20',
  muted: '#4A5C50',
  red: '#B3261E',
  redBorder: '#F0C9C5',
};

const version = `v${appConfig.expo.version}`;

function ProfileRow({ label, icon, value, onPress, latinValue = false }) {
  const { fonts, englishFonts, urdu } = useLanguage();
  const localizedLine = urdu && styles.urduLine;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.iconTile}>
        <Ionicons name={icon} size={23} color={palette.green} />
      </View>
      <Text style={[styles.rowLabel, fonts.bold, localizedLine]}>{label}</Text>
      {value && <Text style={[
        styles.rowValue, latinValue ? englishFonts.regular : fonts.regular, !latinValue && localizedLine,
      ]}>{value}</Text>}
      {onPress && <Ionicons name={urdu ? 'chevron-back' : 'chevron-forward'} size={19} color={palette.muted} />}
    </Pressable>
  );
}

export default function ProfileScreen({ navigation }) {
  const { session, signOut } = useAuth();
  const user = session?.user;
  const userId = user?.id;
  const { language, urdu, fonts, englishFonts } = useLanguage();
  const [savedChecks, setSavedChecks] = useState(null);
  const [busy, setBusy] = useState(false);
  const signingOut = useRef(false);

  useFocusEffect(useCallback(() => {
    if (!userId) return;
    let active = true;
    getSavedScanCount(userId).then((count) => {
      if (active) setSavedChecks({ userId, count });
    }).catch(() => {
      if (active) setSavedChecks({ userId, count: null });
    });
    return () => { active = false; };
  }, [userId]));

  const copy = translations[language];
  const localizedLine = urdu && styles.urduLine;
  const storedName = user?.user_metadata?.full_name;
  const hasName = typeof storedName === 'string' && Boolean(storedName.trim());
  const name = hasName ? storedName.trim() : copy.farmer;
  const urduName = urdu && /\p{Script=Arabic}/u.test(name);
  const nameFont = urduName ? fonts.extraBold : englishFonts.extraBold;
  const initial = Array.from(name)[0].toUpperCase();
  const email = user?.email;
  const countReady = savedChecks?.userId === userId && Boolean(savedChecks);
  const count = countReady ? savedChecks.count : null;
  const countLabel = Number.isInteger(count) && count >= 0
    ? copy.checkCount(new Intl.NumberFormat(urdu ? 'ur-PK' : 'en').format(count), count === 1)
    : countReady || !userId ? copy.countUnavailable : copy.loadingCount;

  async function handleSignOut() {
    if (signingOut.current) return;
    signingOut.current = true;
    setBusy(true);
    try {
      await signOut();
      // The existing auth navigator returns to Welcome when the session clears.
    } catch {
      Alert.alert(copy.signOut, copy.signOutError, [{ text: copy.ok }]);
    } finally {
      signingOut.current = false;
      setBusy(false);
    }
  }

  function confirmSignOut() {
    if (signingOut.current) return;
    Alert.alert(copy.signOut, copy.confirmation, [
      { text: copy.cancel, style: 'cancel' },
      { text: copy.signOut, style: 'destructive', onPress: handleSignOut },
    ], { cancelable: true });
  }

  function openPasswordRecovery() {
    navigation.getParent()?.navigate('AccountPasswordRecovery', { email });
  }

  return (
    <View style={[styles.screen, urdu && styles.rtl]}>
      <MainHeader firstName={hasName ? getFirstName(user, language) : copy.farmer} navigation={navigation} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.identity]}>
          <View style={styles.avatar}>
            <Text style={[styles.initial, nameFont, urduName && styles.urduInitial]}>{initial}</Text>
          </View>
          <View style={styles.identityCopy}>
            <Text accessibilityRole="header" style={[
              styles.name, nameFont, urdu && (urduName ? styles.urduName : styles.ltrIdentity),
            ]}>{name}</Text>
            <Text style={[
              styles.email, email ? englishFonts.regular : fonts.regular,
              urdu && (email ? styles.ltrIdentity : localizedLine),
            ]}>
              {email || copy.emailUnavailable}
            </Text>
            <View style={styles.countBadge}>
              <Text accessibilityLiveRegion="polite" style={[styles.count, fonts.extraBold, localizedLine]}>{countLabel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card} accessibilityLabel={copy.account}>
          <ProfileRow label={copy.editProfile} icon="person-outline" value={copy.pending} />
          <View style={styles.divider} />
          <ProfileRow label={copy.changePassword} icon="lock-closed-outline" onPress={openPasswordRecovery} />
        </View>

        <View style={styles.card} accessibilityLabel={copy.preferences}>
          <ProfileRow label={copy.notifications} icon="notifications-outline" value={copy.pending} />
        </View>

        <View style={styles.card} accessibilityLabel={copy.support}>
          <ProfileRow label={copy.help} icon="help-circle-outline" value={copy.pending} />
          <View style={styles.divider} />
          <ProfileRow
            label={copy.about}
            icon="information-circle-outline"
            value={version}
            latinValue
            onPress={() => Alert.alert(copy.about, copy.aboutMessage(version), [{ text: copy.ok }])}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={busy ? copy.signingOut : copy.signOut}
          accessibilityState={{ disabled: busy, busy }}
          disabled={busy}
          onPress={confirmSignOut}
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
        >
          {busy ? <ActivityIndicator color={palette.red} /> : <Ionicons name="log-out-outline" size={21} color={palette.red} />}
          <Text style={[styles.signOutText, fonts.bold, localizedLine]}>{busy ? copy.signingOut : copy.signOut}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  rtl: { direction: 'rtl' },
  scroll: { flex: 1 },
  content: {
    width: '100%', maxWidth: 580, alignSelf: 'center',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 12,
  },
  card: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 21 },
  identity: { minHeight: 114, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: palette.green,
    alignItems: 'center', justifyContent: 'center',
  },
  initial: { color: palette.white, fontSize: 31, lineHeight: 38, fontWeight: '800', includeFontPadding: false },
  identityCopy: { flex: 1, minWidth: 0 },
  name: { color: palette.text, fontSize: 23, lineHeight: 29, fontWeight: '800', letterSpacing: -0.4, includeFontPadding: false },
  email: { color: palette.muted, fontSize: 15.5, lineHeight: 21, marginTop: 2, includeFontPadding: false },
  countBadge: { minHeight: 24, marginTop: 7, paddingHorizontal: 10, borderRadius: 12, backgroundColor: palette.mint, alignSelf: 'flex-start', justifyContent: 'center' },
  count: { color: palette.green, fontSize: 13.5, lineHeight: 18, fontWeight: '800', includeFontPadding: false },
  row: {
    minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  iconTile: {
    width: 38, height: 38, borderRadius: 11, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  rowLabel: { flex: 1, color: palette.text, fontSize: 16, lineHeight: 22, fontWeight: '700', includeFontPadding: false },
  rowValue: { maxWidth: '40%', color: palette.muted, fontSize: 14.5, lineHeight: 21, includeFontPadding: false },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 14, backgroundColor: palette.border },
  signOut: {
    minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
    borderWidth: 1.5, borderRadius: 16, borderColor: palette.redBorder, backgroundColor: palette.white,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  signOutText: { color: palette.red, fontSize: 17, lineHeight: 23, fontWeight: '700', includeFontPadding: false },
  pressed: { opacity: 0.75 },
  urduName: { lineHeight: 43, letterSpacing: 0, textAlign: 'right', writingDirection: 'rtl' },
  urduInitial: { lineHeight: 48 },
  urduLine: { lineHeight: 34, writingDirection: 'rtl' },
  ltrIdentity: { writingDirection: 'ltr', textAlign: 'right' },
});
