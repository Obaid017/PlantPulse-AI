import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import MainHeader, { getFirstName } from '../components/MainHeader';
import RecentScanCard from '../components/RecentScanCard';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import translations from '../locales/home';
import { getScanHistory } from '../services/scanHistoryService';

const palette = {
  background: '#F4F8F5',
  white: '#FFFFFF',
  green: '#16803C',
  greenHighlight: '#1D8B44',
  mint: '#E6F4EA',
  thumbnail: '#D3E9DA',
  text: '#1A2B20',
  muted: '#4A5C50',
  border: '#E3EAE4',
  tip: '#FFF6E0',
  tipTitle: '#7A4F00',
  tipText: '#40300F',
};

const recentScanLimit = 3;

function SectionHeading({ title, action, actionLabel, onPress, fonts, urdu }) {
  return (
    <View style={styles.sectionHeading}>
      <Text accessibilityRole="header" style={[styles.sectionTitle, fonts.extraBold, urdu && styles.urduBody]}>{title}</Text>
      <Pressable accessibilityRole="link" accessibilityLabel={actionLabel} onPress={onPress} style={styles.sectionAction}>
        <Text style={[styles.link, fonts.bold, urdu && styles.urduBody]}>{action}</Text>
      </Pressable>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const { language, fonts, urdu, englishFonts } = useLanguage();
  const copy = translations[language];
  const firstName = getFirstName(session?.user, language);
  const nameFont = urdu && !/\p{Script=Arabic}/u.test(firstName) ? englishFonts.extraBold : fonts.extraBold;
  const [scanState, setScanState] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useFocusEffect(useCallback(() => {
    if (!userId) return;
    let active = true;
    setScanState({ userId, status: 'loading' });

    getScanHistory(userId, recentScanLimit).then((scans) => {
      if (active) setScanState({ userId, status: 'ready', scans: scans.slice(0, recentScanLimit) });
    }).catch(() => {
      if (active) setScanState({ userId, status: 'error' });
    });

    return () => { active = false; };
  }, [userId, loadAttempt]));

  const currentScans = scanState?.userId === userId ? scanState : null;
  const loading = Boolean(userId) && (!currentScans || currentScans.status === 'loading');

  function openReport(scan) {
    navigation.getParent()?.navigate('SavedScanDetail', { scanId: scan.id });
  }

  return (
    <View style={[styles.screen, { direction: urdu ? 'rtl' : 'ltr' }]}>
      <MainHeader firstName={firstName} navigation={navigation} />

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.column, styles.content]}>
        <Text accessibilityRole="header" style={[styles.greeting, fonts.extraBold, urdu && styles.urduHeading]}>
          {copy.greeting}<Text style={nameFont}>{firstName}</Text>
        </Text>
        <Text style={[styles.introduction, fonts.regular, urdu && styles.urduBody]}>{copy.introduction}</Text>

        <View style={styles.hero}>
          <View pointerEvents="none" style={styles.heroCircle} />
          <Text accessibilityRole="header" style={[styles.heroTitle, fonts.extraBold, urdu && styles.urduHeading]}>{copy.checkHeading}</Text>
          <Text style={[styles.heroDescription, fonts.regular, urdu && styles.urduBody]}>{copy.checkDescription}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy.checkLeaf}
            onPress={() => navigation.navigate('Scan')}
            style={({ pressed }) => [styles.checkButton, pressed && styles.pressed]}
          >
            <Ionicons name="camera-outline" size={22} color={palette.green} />
            <Text style={[styles.checkButtonText, fonts.extraBold, urdu && styles.urduHeading]}>{copy.checkLeaf}</Text>
          </Pressable>
        </View>

        <SectionHeading
          title={copy.recentChecks}
          action={copy.viewAll}
          actionLabel={copy.viewAllChecks}
          onPress={() => navigation.navigate('History')}
          fonts={fonts}
          urdu={urdu}
        />
        {loading ? (
          <ActivityIndicator color={palette.green} style={styles.loading} />
        ) : currentScans?.status === 'error' ? (
          <View style={[styles.card, styles.errorCard]}>
            <Text style={[styles.cardTitle, fonts.bold, urdu && styles.urduBody]}>{copy.loadError}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setLoadAttempt((attempt) => attempt + 1)}
              style={styles.sectionAction}
            >
              <Text style={[styles.link, fonts.bold, urdu && styles.urduBody]}>{copy.retry}</Text>
            </Pressable>
          </View>
        ) : currentScans?.scans?.length ? (
          currentScans.scans.map((scan) => (
            <RecentScanCard key={scan.id} scan={scan} onPress={() => openReport(scan)} />
          ))
        ) : (
          <View style={[styles.card, styles.emptyCard]}>
            <View style={styles.leafTile}>
              <Ionicons name="leaf" size={22} color={palette.green} />
            </View>
            <View style={styles.cardCopy}>
              <Text style={[styles.cardTitle, fonts.bold, urdu && styles.urduBody]}>{copy.noChecks}</Text>
              <Text style={[styles.emptyDescription, fonts.regular, urdu && styles.urduBody]}>{copy.noChecksDescription}</Text>
            </View>
          </View>
        )}

        <View style={styles.tip}>
          <Text style={[styles.tipTitle, fonts.extraBold, urdu && styles.urduBody]}>{copy.tip}</Text>
          <Text style={[styles.tipDescription, fonts.regular, urdu && styles.urduBody]}>{copy.tipDescription}</Text>
        </View>

        <SectionHeading
          title={copy.learn}
          action={copy.seeAll}
          actionLabel={copy.seeAllGuides}
          onPress={() => navigation.navigate('Learn')}
          fonts={fonts}
          urdu={urdu}
        />
        <View style={[styles.card, styles.videoCard]}>
          <View style={styles.thumbnail}>
            <View style={styles.playCircle}>
              <Ionicons name="play" size={16} color={palette.green} />
            </View>
          </View>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, fonts.bold, urdu && styles.urduBody]}>{copy.videoTitle}</Text>
            <Text style={[styles.videoDescription, fonts.regular, urdu && styles.urduBody]}>{copy.videoDescription}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  urduBody: { lineHeight: 32, writingDirection: 'rtl', letterSpacing: 0 },
  urduHeading: { lineHeight: 46, writingDirection: 'rtl', letterSpacing: 0 },
  screen: { flex: 1, backgroundColor: palette.background },
  scroll: { flex: 1 },
  column: { width: '100%', maxWidth: 580, alignSelf: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 16 },
  greeting: {
    color: palette.text, fontSize: 26, fontWeight: '800', lineHeight: 34,
    letterSpacing: -0.6, includeFontPadding: false,
  },
  introduction: { color: palette.muted, fontSize: 15.5, lineHeight: 21, marginTop: 4, includeFontPadding: false },
  hero: { marginTop: 14, padding: 20, borderRadius: 24, backgroundColor: palette.green, overflow: 'hidden' },
  heroCircle: {
    position: 'absolute', top: -52, right: -40, width: 170,
    height: 170, borderRadius: 85, backgroundColor: palette.greenHighlight,
  },
  heroTitle: {
    color: palette.white, fontSize: 24, fontWeight: '800', lineHeight: 30,
    letterSpacing: -0.55, includeFontPadding: false,
  },
  heroDescription: {
    color: palette.white, fontSize: 15.5, lineHeight: 21,
    marginTop: 6, maxWidth: 265, includeFontPadding: false,
  },
  checkButton: {
    marginTop: 14, minHeight: 54, borderRadius: 16, paddingHorizontal: 14,
    paddingVertical: 8, backgroundColor: palette.white, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 12,
  },
  checkButtonText: {
    color: palette.green, fontSize: 18, fontWeight: '800', lineHeight: 24,
    includeFontPadding: false, flexShrink: 1,
  },
  pressed: { opacity: 0.85 },
  sectionHeading: {
    minHeight: 44, marginTop: 13, gap: 10, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  sectionTitle: {
    flexShrink: 1, color: palette.text, fontSize: 19, fontWeight: '800',
    lineHeight: 24, letterSpacing: -0.3, includeFontPadding: false,
  },
  sectionAction: { minHeight: 44, justifyContent: 'center' },
  link: { color: palette.green, fontSize: 16, fontWeight: '700', lineHeight: 22, includeFontPadding: false },
  loading: { minHeight: 88 },
  card: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 20 },
  emptyCard: { paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardCopy: { flex: 1 },
  leafTile: {
    width: 46, height: 46, borderRadius: 14, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  cardTitle: { color: palette.text, fontSize: 16, fontWeight: '700', lineHeight: 21, includeFontPadding: false },
  emptyDescription: { marginTop: 2, color: palette.muted, fontSize: 14.5, lineHeight: 19, includeFontPadding: false },
  errorCard: { paddingTop: 16, paddingHorizontal: 16, alignItems: 'flex-start' },
  tip: { marginTop: 16, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 20, backgroundColor: palette.tip },
  tipTitle: { color: palette.tipTitle, fontSize: 14, fontWeight: '800', lineHeight: 20, includeFontPadding: false },
  tipDescription: { marginTop: 2, color: palette.tipText, fontSize: 15.5, lineHeight: 21, includeFontPadding: false },
  videoCard: { padding: 9, gap: 14, flexDirection: 'row', alignItems: 'center' },
  thumbnail: {
    width: 112, maxWidth: '34%', height: 80, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', backgroundColor: palette.thumbnail,
  },
  playCircle: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: palette.white,
    alignItems: 'center', justifyContent: 'center',
  },
  videoDescription: { marginTop: 5, color: palette.muted, fontSize: 13.5, lineHeight: 18, includeFontPadding: false },
});
