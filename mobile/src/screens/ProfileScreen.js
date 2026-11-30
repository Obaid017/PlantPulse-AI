import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import appConfig from '../../app.json';
import LanguagePicker from '../components/LanguagePicker';
import MainHeader, { getFirstName, useMainFonts } from '../components/MainHeader';
import { useAuth } from '../context/AuthContext';
import { languageKey } from '../locales/language';
import translations from '../locales/profile';
import welcomeTranslations from '../locales/welcome';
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

const urduFontAssets = {
  NastaliqRegular: require('@expo-google-fonts/noto-nastaliq-urdu/400Regular/NotoNastaliqUrdu_400Regular.ttf'),
  NastaliqBold: require('@expo-google-fonts/noto-nastaliq-urdu/700Bold/NotoNastaliqUrdu_700Bold.ttf'),
};
const urduFonts = {
  regular: { fontFamily: 'NastaliqRegular' },
  bold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
};
const version = `v${appConfig.expo.version}`;

function ProfileRow({ label, icon, value, onPress, fonts, urdu }) {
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
      {value && <Text style={[styles.rowValue, fonts.regular, localizedLine]}>{value}</Text>}
      {onPress && <Ionicons name={urdu ? 'chevron-back' : 'chevron-forward'} size={19} color={palette.muted} />}
    </Pressable>
  );
}

export default function ProfileScreen({ navigation }) {
  const { session, signOut } = useAuth();
  const user = session?.user;
  const userId = user?.id;
  const englishFonts = useMainFonts();
  const [urduFontsLoaded] = useFonts(urduFontAssets);
  const [language, setLanguage] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [savedChecks, setSavedChecks] = useState(null);
  const [busy, setBusy] = useState(false);
  const signingOut = useRef(false);
  const savingLanguage = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(languageKey).then((preference) => {
      if (active) setLanguage(preference === 'ur' ? 'ur' : 'en');
    }).catch(() => {
      if (active) setLanguage('en');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (language) navigation.setOptions({ tabBarLabel: translations[language].title });
  }, [language, navigation]);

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

  if (!language) return <View style={styles.screen} />;

  const copy = translations[language];
  const urdu = language === 'ur';
  const fontsByLanguage = { en: englishFonts, ur: urduFontsLoaded ? urduFonts : {} };
  const fonts = fontsByLanguage[language];
  const localizedLine = urdu && styles.urduLine;
  const storedName = user?.user_metadata?.full_name;
  const hasName = typeof storedName === 'string' && Boolean(storedName.trim());
  const name = hasName ? storedName.trim() : copy.farmer;
  const initial = Array.from(name)[0].toUpperCase();
  const email = user?.email;
  const countReady = savedChecks?.userId === userId && Boolean(savedChecks);
  const count = countReady ? savedChecks.count : null;
  const countLabel = Number.isInteger(count) && count >= 0
    ? copy.checkCount(new Intl.NumberFormat(urdu ? 'ur-PK' : 'en').format(count), count === 1)
    : countReady || !userId ? copy.countUnavailable : copy.loadingCount;

  async function selectLanguage(nextLanguage) {
    if (savingLanguage.current) return;
    if (nextLanguage === language) {
      setPickerOpen(false);
      return;
    }

    savingLanguage.current = true;
    try {
      await AsyncStorage.setItem(languageKey, nextLanguage);
      setLanguage(nextLanguage);
      setPickerOpen(false);
    } catch {
      setPickerOpen(false);
      Alert.alert(copy.language, copy.languageError, [{ text: copy.ok }]);
    } finally {
      savingLanguage.current = false;
    }
  }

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
      <MainHeader firstName={hasName ? getFirstName(user) : copy.farmer} fonts={fonts} navigation={navigation} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.identity]}>
          <View style={styles.avatar}>
            <Text style={[styles.initial, fonts.extraBold, urdu && styles.urduInitial]}>{initial}</Text>
          </View>
          <View style={styles.identityCopy}>
            <Text accessibilityRole="header" style={[styles.name, fonts.extraBold, urdu && styles.urduName]}>{name}</Text>
            <Text style={[styles.email, fonts.regular, localizedLine, urdu && email && styles.emailRtl]}>
              {email || copy.emailUnavailable}
            </Text>
            <View style={styles.countBadge}>
              <Text accessibilityLiveRegion="polite" style={[styles.count, fonts.extraBold, localizedLine]}>{countLabel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card} accessibilityLabel={copy.account}>
          <ProfileRow label={copy.editProfile} icon="person-outline" value={copy.pending} fonts={fonts} urdu={urdu} />
          <View style={styles.divider} />
          <ProfileRow label={copy.changePassword} icon="lock-closed-outline" onPress={openPasswordRecovery} fonts={fonts} urdu={urdu} />
        </View>

        <View style={styles.card} accessibilityLabel={copy.preferences}>
          <ProfileRow
            label={copy.language}
            icon="globe-outline"
            value={welcomeTranslations[language].languageName}
            onPress={() => setPickerOpen(true)}
            fonts={fonts}
            urdu={urdu}
          />
          <View style={styles.divider} />
          <ProfileRow label={copy.notifications} icon="notifications-outline" value={copy.pending} fonts={fonts} urdu={urdu} />
        </View>

        <View style={styles.card} accessibilityLabel={copy.support}>
          <ProfileRow label={copy.help} icon="help-circle-outline" value={copy.pending} fonts={fonts} urdu={urdu} />
          <View style={styles.divider} />
          <ProfileRow
            label={copy.about}
            icon="information-circle-outline"
            value={version}
            onPress={() => Alert.alert(copy.about, copy.aboutMessage(version), [{ text: copy.ok }])}
            fonts={fonts}
            urdu={urdu}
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

      <LanguagePicker
        visible={pickerOpen}
        language={language}
        onClose={() => setPickerOpen(false)}
        onSelect={selectLanguage}
        fontsByLanguage={fontsByLanguage}
      />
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
  urduName: { lineHeight: 43, letterSpacing: 0 },
  urduInitial: { lineHeight: 48 },
  urduLine: { lineHeight: 31 },
  emailRtl: { writingDirection: 'ltr', textAlign: 'right' },
});
