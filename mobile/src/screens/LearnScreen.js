import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import MainHeader, { getFirstName, useMainFonts } from '../components/MainHeader';
import PhotoTips from '../components/PhotoTips';
import { useAuth } from '../context/AuthContext';
import { getDiseaseCare } from '../data/diseaseCare';
import { languageKey } from '../locales/language';
import translations from '../locales/learn';

const palette = {
  background: '#F4F8F5',
  white: '#FFFFFF',
  border: '#E3EAE4',
  mint: '#E6F4EA',
  thumbnail: '#D3E9DA',
  thumbnailLeaf: '#82CDA0',
  leaf: '#3AAE65',
  vein: '#D9F3E1',
  green: '#16803C',
  text: '#1A2B20',
  muted: '#4A5C50',
};

const guides = [
  { titleKey: 'leafSpot', careKey: 'early leaf spot', spotColor: '#93542A' },
  { titleKey: 'rust', careKey: 'rust', spotColor: '#F5A524' },
  { titleKey: 'lateBlight', spotColor: '#754322' },
];

const urduFontAssets = {
  NastaliqRegular: require('@expo-google-fonts/noto-nastaliq-urdu/400Regular/NotoNastaliqUrdu_400Regular.ttf'),
  NastaliqBold: require('@expo-google-fonts/noto-nastaliq-urdu/700Bold/NotoNastaliqUrdu_700Bold.ttf'),
};
const urduFonts = {
  regular: { fontFamily: 'NastaliqRegular' },
  bold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
};

function LeafArt({ large = false, spotColor }) {
  return (
    <View pointerEvents="none" style={[styles.leaf, large && styles.largeLeaf]}>
      <View style={[styles.vein, large && styles.largeVein]} />
      {spotColor && (
        <>
          <View style={[styles.spot, styles.spotTop, { backgroundColor: spotColor }]} />
          <View style={[styles.spot, styles.spotMiddle, { backgroundColor: spotColor }]} />
          <View style={[styles.spot, styles.spotBottom, { backgroundColor: spotColor }]} />
        </>
      )}
    </View>
  );
}

export default function LearnScreen({ navigation }) {
  const { session } = useAuth();
  const englishFonts = useMainFonts();
  const [urduFontsLoaded] = useFonts(urduFontAssets);
  const [language, setLanguage] = useState(null);
  const [showPhotoTips, setShowPhotoTips] = useState(false);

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

  if (!language) return <View style={styles.screen} />;

  const copy = translations[language];
  const urdu = language === 'ur';
  const fonts = urdu ? (urduFontsLoaded ? urduFonts : {}) : englishFonts;
  const localizedLine = urdu && styles.urduLine;
  const count = new Intl.NumberFormat(urdu ? 'ur-PK' : 'en').format(guides.length);

  return (
    <View style={[styles.screen, urdu && styles.rtl]}>
      <MainHeader firstName={getFirstName(session?.user)} fonts={fonts} navigation={navigation} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, fonts.extraBold, urdu && styles.urduTitle]}>{copy.title}</Text>
        <Text style={[styles.introduction, fonts.regular, localizedLine]}>{copy.description}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.videoTitle}
          accessibilityHint={copy.photoTipsHint}
          accessibilityState={{ expanded: showPhotoTips }}
          onPress={() => setShowPhotoTips((open) => !open)}
          style={({ pressed }) => [styles.card, styles.video, pressed && styles.pressed]}
        >
          <View style={styles.thumbnail}>
            <LeafArt large />
            <View style={styles.play}>
              <Ionicons name="play" size={23} color={palette.green} />
            </View>
          </View>
          <View style={styles.videoCopy}>
            <Text style={[styles.videoTitle, fonts.extraBold, localizedLine]}>{copy.videoTitle}</Text>
            <Text style={[styles.caption, fonts.regular, localizedLine]}>{copy.videoPlaceholder}</Text>
          </View>
        </Pressable>
        {showPhotoTips && <PhotoTips language={language} fonts={fonts} />}

        <View style={styles.sectionHeading}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, fonts.extraBold, localizedLine]}>{copy.guides}</Text>
          <Text style={[styles.guideCount, fonts.regular, localizedLine]}>{copy.guideCount(count)}</Text>
        </View>

        <View style={styles.guideRows}>
          {guides.map(({ titleKey, careKey, spotColor }) => {
            const title = copy[titleKey];
            const signs = careKey ? getDiseaseCare(careKey)?.signs : null;
            const subtitle = signs?.[language] || signs?.en || copy.comingSoon;

            return (
              <Pressable
                key={titleKey}
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityHint={copy.comingSoon}
                onPress={() => Alert.alert(title, copy.comingSoon)}
                style={({ pressed }) => [styles.card, styles.guideRow, pressed && styles.pressed]}
              >
                <View style={styles.guideIcon}>
                  <LeafArt spotColor={spotColor} />
                </View>
                <View style={styles.guideCopy}>
                  <Text style={[styles.guideTitle, fonts.extraBold, localizedLine]}>{title}</Text>
                  <Text numberOfLines={2} style={[styles.caption, fonts.regular, localizedLine]}>{subtitle}</Text>
                </View>
                <Ionicons name={urdu ? 'chevron-back' : 'chevron-forward'} size={20} color={palette.muted} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  rtl: { direction: 'rtl' },
  scroll: { flex: 1 },
  content: {
    width: '100%', maxWidth: 580, alignSelf: 'center', paddingHorizontal: 20,
    paddingTop: 18, paddingBottom: 24,
  },
  title: {
    color: palette.text, fontSize: 26, lineHeight: 34, fontWeight: '800',
    letterSpacing: -0.6, includeFontPadding: false,
  },
  introduction: { marginTop: 4, color: palette.muted, fontSize: 15.5, lineHeight: 21, includeFontPadding: false },
  card: { backgroundColor: palette.white, borderColor: palette.border, borderWidth: 1, overflow: 'hidden' },
  pressed: { opacity: 0.8 },
  video: { marginTop: 10, borderRadius: 22 },
  thumbnail: {
    height: 156, backgroundColor: palette.thumbnail, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  play: { width: 60, height: 60, borderRadius: 30, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center' },
  videoCopy: { paddingHorizontal: 16, paddingVertical: 11 },
  videoTitle: { color: palette.text, fontSize: 18, lineHeight: 24, fontWeight: '800', includeFontPadding: false },
  caption: { color: palette.muted, fontSize: 14.5, lineHeight: 19, marginTop: 3, includeFontPadding: false },
  sectionHeading: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    minHeight: 44, marginTop: 9, gap: 12,
  },
  sectionTitle: { flex: 1, color: palette.text, fontSize: 19, lineHeight: 25, fontWeight: '800', includeFontPadding: false },
  guideCount: { color: palette.muted, fontSize: 14.5, lineHeight: 20, includeFontPadding: false },
  guideRows: { gap: 10 },
  guideRow: { minHeight: 72, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 13 },
  guideIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: palette.mint, alignItems: 'center', justifyContent: 'center' },
  guideCopy: { flex: 1, minWidth: 0 },
  guideTitle: { color: palette.text, fontSize: 16, lineHeight: 21, fontWeight: '800', includeFontPadding: false },
  leaf: { width: 15, height: 25, backgroundColor: palette.leaf, borderRadius: 20, overflow: 'hidden', transform: [{ rotate: '17deg' }] },
  largeLeaf: { position: 'absolute', top: 8, end: 13, width: 114, height: 167, borderRadius: 90, backgroundColor: palette.thumbnailLeaf },
  vein: { position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, backgroundColor: palette.vein },
  largeVein: { width: 2.5 },
  spot: { position: 'absolute', width: 3.5, height: 3.5, borderRadius: 2 },
  spotTop: { top: 6, left: 4 },
  spotMiddle: { top: 10, left: 9 },
  spotBottom: { top: 16, left: 5 },
  urduTitle: { lineHeight: 45, letterSpacing: 0 },
  urduLine: { lineHeight: 30 },
});
