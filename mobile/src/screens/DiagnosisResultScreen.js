import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMainFonts } from '../components/MainHeader';
import { languageKey } from '../locales/language';
import translations from '../locales/report';

const palette = {
  white: '#FFFFFF',
  background: '#F4F8F5',
  border: '#E3EAE4',
  mint: '#E6F4EA',
  green: '#16803C',
  darkGreen: '#123B25',
  text: '#1A2B20',
  muted: '#4A5C50',
  amber: '#FFF3D9',
  amberText: '#784F09',
};

const levels = [
  { name: 'Low', segment: '#3DAE65', fill: '#E1F4E8', text: '#176535' },
  { name: 'Mild', segment: '#B2CF38', fill: '#EFF6CF', text: '#526407' },
  { name: 'Moderate', segment: '#F5A524', fill: '#FFF0CD', text: '#794E00' },
  { name: 'Severe', segment: '#E9604D', fill: '#FCE5E1', text: '#A33224' },
];

const urduFontAssets = {
  NastaliqRegular: require('@expo-google-fonts/noto-nastaliq-urdu/400Regular/NotoNastaliqUrdu_400Regular.ttf'),
  NastaliqBold: require('@expo-google-fonts/noto-nastaliq-urdu/700Bold/NotoNastaliqUrdu_700Bold.ttf'),
};
const urduFonts = {
  regular: { fontFamily: 'NastaliqRegular', fontWeight: 'normal' },
  bold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
};

function readPercent(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= 100 ? number : null;
}

function ReportImage({ title, caption, uri, legend, copy, fonts, urdu }) {
  const [failedUri, setFailedUri] = useState(null);
  const available = Boolean(uri && failedUri !== uri);

  return (
    <View style={[styles.card, styles.imageCard]}>
      <View style={styles.imageFrame}>
        {available ? (
          <Image
            source={{ uri }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setFailedUri(uri)}
            accessible
            accessibilityLabel={title}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="image-outline" size={25} color={palette.muted} />
            <Text style={[styles.imageMissing, fonts.bold, urdu && styles.urduBody]}>{copy.noImage}</Text>
          </View>
        )}
      </View>
      <View style={styles.imageCopy}>
        <Text accessibilityRole="header" style={[styles.imageTitle, fonts.extraBold, urdu && styles.urduBody]}>{title}</Text>
        <Text style={[styles.caption, fonts.regular, urdu && styles.urduBody]}>{caption}</Text>
        {legend && available && (
          <View style={styles.legend}>
            <Text style={[styles.legendLabel, fonts.bold, urdu && styles.urduBody]}>{copy.hotLow}</Text>
            <View style={[
              styles.legendBar,
              { experimental_backgroundImage: `linear-gradient(to ${urdu ? 'left' : 'right'}, #3DAE65, #F5E35B, #F5A524, #E83B2E)` },
            ]} />
            <Text style={[styles.legendLabel, fonts.bold, urdu && styles.urduBody]}>{copy.hotHigh}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function SeverityCard({ severity, value, level, healthy, copy, fonts, urdu }) {
  return (
    <View style={[styles.card, styles.detailsCard]}>
      <View style={styles.severityHeader}>
        <Text accessibilityRole="header" style={[styles.severityTitle, fonts.bold, urdu && styles.urduBody]}>{copy.severity}</Text>
        {level && (
          <View style={[styles.levelPill, { backgroundColor: level.fill }]}>
            <Text style={[styles.levelText, { color: level.text }, fonts.extraBold, urdu && styles.urduBody]}>
              {copy.levels[level.name]}
            </Text>
          </View>
        )}
      </View>
      {severity !== null ? (
        <>
          <View style={styles.severityValueRow}>
            <Text style={[styles.severityValue, fonts.extraBold, urdu && styles.urduNumber]}>{value}</Text>
            <Text style={[styles.affected, fonts.regular, urdu && styles.urduBody]}>{copy.affected}</Text>
          </View>
          <View style={styles.scale}>
            <View style={styles.scaleTrack}>
              {levels.map((item) => <View key={item.name} style={[styles.segment, { backgroundColor: item.segment }]} />)}
            </View>
            <View style={[
              styles.marker,
              { start: `${severity}%`, transform: [{ translateX: urdu ? 9 : -9 }] },
            ]} />
          </View>
          <View style={styles.scaleLabels}>
            {levels.map((item, index) => (
              <View key={item.name} style={styles.scaleLabel}>
                <Text style={[
                  styles.scaleName, fonts.bold, urdu && styles.urduBody, level === item && { color: item.text },
                ]}>
                  {copy.levels[item.name]}
                </Text>
                <Text style={[styles.scaleRange, fonts.regular]}>{copy.ranges[index]}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <Text style={[styles.description, fonts.regular, urdu && styles.urduBody]}>
          {healthy ? copy.noDisease : copy.unavailable}
        </Text>
      )}
    </View>
  );
}

export default function DiagnosisResultScreen({
  report, savedId, saveFailed, fromHistory, loading, onRetry, onBack, onCheckAnother, onViewTreatment,
}) {
  const insets = useSafeAreaInsets();
  const englishFonts = useMainFonts();
  const [urduFontsLoaded] = useFonts(urduFontAssets);
  const [language, setLanguage] = useState(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(languageKey).then((preference) => {
      if (active) setLanguage(preference === 'ur' ? 'ur' : 'en');
    }).catch(() => {
      if (active) setLanguage('en');
    });
    return () => { active = false; };
  }, []);

  if (!language) return <View style={styles.screen} />;

  const copy = translations[language];
  const urdu = language === 'ur';
  const fonts = urdu ? (urduFontsLoaded ? urduFonts : {}) : englishFonts;
  const direction = urdu && styles.rtl;
  const severity = readPercent(report?.severity_percent);
  const confidence = readPercent(report?.confidence);
  const level = levels.find(({ name }) => name === report?.severity_level);
  const percent = new Intl.NumberFormat(urdu ? 'ur-PK' : 'en', {
    style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2,
  });
  const confidenceText = confidence === null ? null : percent.format(confidence / 100);
  const severityText = severity === null ? null : percent.format(severity / 100);
  const hasLeafMask = fromHistory || report?.has_leaf_mask === true;
  const healthy = hasLeafMask && report?.status === 'healthy';
  const validDisease = hasLeafMask && report?.status === 'diseased' && severity > 0 && level && Boolean(report.disease_name);
  const lowConfidence = confidence !== null && confidence < 75;
  const usable = !lowConfidence && (healthy || validDisease);
  const diseaseName = healthy ? copy.healthy : report?.disease_name || copy.uncertain;

  async function shareReport() {
    const details = [
      copy.title,
      copy.shareDisease(diseaseName),
      confidenceText && copy.shareConfidence(confidenceText),
      severityText && copy.shareSeverity(severityText),
      level && copy.shareLevel(copy.levels[level.name]),
    ].filter(Boolean);
    try {
      await Share.share({ title: copy.title, message: details.join('\n') }, { dialogTitle: copy.share });
    } catch {
      Alert.alert(copy.share, copy.shareError);
    }
  }

  return (
    <View style={[styles.screen, direction]}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.white} />
      <View style={[styles.header, { paddingTop: Math.max(40, insets.top + 12) }]}>
        <View style={[styles.column, styles.headerRow]}>
          <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={onBack} style={styles.back}>
            <Ionicons name={urdu ? 'chevron-forward' : 'chevron-back'} size={25} color={palette.darkGreen} />
          </Pressable>
          <Text accessibilityRole="header" style={[styles.title, fonts.extraBold, urdu && styles.urduBody]}>{copy.title}</Text>
          {savedId && (
            <View accessible accessibilityLabel={copy.saved} style={styles.saved}>
              <Ionicons name="checkmark" size={17} color={palette.green} />
              <Text style={[styles.savedText, fonts.bold, urdu && styles.urduBody]}>{copy.saved}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.column, styles.content]}>
        {loading ? (
          <View style={styles.emptyState} accessibilityLiveRegion="polite">
            <ActivityIndicator color={palette.green} />
            <Text style={[styles.description, fonts.regular, urdu && styles.urduBody]}>{copy.loading}</Text>
          </View>
        ) : !report ? (
          <View style={[styles.card, styles.detailsCard]}>
            <Text style={[styles.imageTitle, fonts.bold, urdu && styles.urduBody]}>{copy.loadError}</Text>
            <Text style={[styles.description, fonts.regular, urdu && styles.urduBody]}>{copy.loadHelp}</Text>
            <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
              <Text style={[styles.outlineText, fonts.bold, urdu && styles.urduBody]}>{copy.retry}</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {!usable && (
              <View style={styles.notice}>
                <Text style={[styles.noticeText, fonts.regular, urdu && styles.urduBody]}>{copy.uncertainNotice}</Text>
              </View>
            )}
            <View style={[styles.card, styles.detailsCard]}>
              <Text style={[styles.eyebrow, fonts.bold, urdu && styles.urduBody]}>{healthy ? copy.noDisease : copy.detected}</Text>
              <Text style={[styles.disease, fonts.extraBold, urdu && styles.urduTitle]}>{diseaseName}</Text>
              {confidence !== null ? (
                <View
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityLabel={copy.sure(confidenceText)}
                  accessibilityValue={{ min: 0, max: 100, now: confidence }}
                  style={styles.confidence}
                >
                  <View style={styles.confidenceTrack}>
                    <View style={[styles.confidenceFill, { width: `${confidence}%` }]} />
                  </View>
                  <Text style={[styles.sure, fonts.extraBold, urdu && styles.urduBody]}>{copy.sure(confidenceText)}</Text>
                </View>
              ) : (
                <Text style={[styles.description, fonts.regular, urdu && styles.urduBody]}>{copy.confidenceMissing}</Text>
              )}
            </View>
            <View style={styles.imagesRow}>
              <ReportImage title={copy.infected} caption={copy.infectedCaption} uri={report.images?.overlay} {...{ copy, fonts, urdu }} />
              <ReportImage title={copy.heatmap} caption={copy.heatmapCaption} uri={report.images?.heatmap} legend {...{ copy, fonts, urdu }} />
            </View>
            <SeverityCard severity={severity} value={severityText} {...{ level, healthy, copy, fonts, urdu }} />
            {saveFailed && (
              <View style={styles.notice} accessibilityLiveRegion="polite">
                <Text style={[styles.noticeText, fonts.regular, urdu && styles.urduBody]}>{copy.saveError}</Text>
              </View>
            )}
            {usable && (
              <Pressable
                accessibilityRole="button"
                onPress={() => onViewTreatment({
                  diseaseName: report.disease_name,
                  status: report.status,
                  severityLevel: report.severity_level,
                  severityPercent: report.severity_percent,
                  ...(savedId ? { scanId: savedId } : {}),
                })}
                style={({ pressed }) => [styles.treatment, pressed && styles.pressed]}
              >
                <Text style={[styles.treatmentText, fonts.extraBold, urdu && styles.urduBody]}>
                  {healthy ? copy.healthyCare : copy.treatment}
                </Text>
                <Ionicons name={urdu ? 'chevron-back' : 'chevron-forward'} size={24} color={palette.white} />
              </Pressable>
            )}
          </>
        )}
      </ScrollView>

      {report && (
        <View style={[styles.footer, { paddingBottom: Math.max(22, insets.bottom + 10) }]}>
          <View style={[styles.column, styles.actions]}>
            <Pressable
              accessibilityRole="button"
              onPress={onCheckAnother}
              style={({ pressed }) => [styles.outline, styles.another, pressed && styles.pressed]}
            >
              <Text style={[styles.outlineText, fonts.bold, urdu && styles.urduBody]}>{copy.checkAnother}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={shareReport}
              style={({ pressed }) => [styles.outline, styles.share, pressed && styles.pressed]}
            >
              <Ionicons name="share-social-outline" size={19} color={palette.green} />
              <Text style={[styles.outlineText, fonts.bold, urdu && styles.urduBody]}>{copy.share}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  rtl: { direction: 'rtl' },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { paddingBottom: 10, backgroundColor: palette.white, borderBottomWidth: 1, borderBottomColor: palette.border },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 10 },
  back: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: '#EFF4F0',
    alignItems: 'center', justifyContent: 'center',
  },
  title: {
    flex: 1, color: palette.darkGreen, fontSize: 20, fontWeight: '800', letterSpacing: -0.5,
    lineHeight: 26, includeFontPadding: false,
  },
  saved: {
    backgroundColor: palette.mint, minHeight: 28, borderRadius: 14, paddingHorizontal: 10,
    flexDirection: 'row', alignItems: 'center', gap: 5,
  },
  savedText: { color: palette.green, fontSize: 13, lineHeight: 18, fontWeight: '700', includeFontPadding: false },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 14, paddingTop: 14, paddingBottom: 24 },
  card: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 20 },
  detailsCard: { padding: 16 },
  eyebrow: { color: palette.muted, fontSize: 14, lineHeight: 19, fontWeight: '700', includeFontPadding: false },
  disease: {
    color: palette.text, fontSize: 25, fontWeight: '800', lineHeight: 31,
    letterSpacing: -0.4, marginTop: 3, includeFontPadding: false,
  },
  confidence: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  confidenceTrack: { flex: 1, height: 10, backgroundColor: '#E2EAE4', borderRadius: 5, overflow: 'hidden' },
  confidenceFill: { height: '100%', alignSelf: 'flex-start', backgroundColor: palette.green, borderRadius: 5 },
  sure: { color: palette.green, fontSize: 15, lineHeight: 20, fontWeight: '800', includeFontPadding: false },
  description: { marginTop: 8, color: palette.muted, fontSize: 14, lineHeight: 20, includeFontPadding: false },
  imagesRow: { flexDirection: 'row', gap: 10 },
  imageCard: { flex: 1, minWidth: 0, overflow: 'hidden' },
  imageFrame: { width: '100%', aspectRatio: 0.96, backgroundColor: '#DCEFE3' },
  image: { width: '100%', height: '100%' },
  imageFallback: { flex: 1, padding: 10, alignItems: 'center', justifyContent: 'center', gap: 8 },
  imageMissing: { color: palette.muted, fontSize: 13, lineHeight: 18, textAlign: 'center', fontWeight: '700' },
  imageCopy: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 },
  imageTitle: { color: palette.text, fontSize: 16, lineHeight: 21, fontWeight: '800', includeFontPadding: false },
  caption: { color: palette.muted, fontSize: 13, lineHeight: 17, includeFontPadding: false, marginTop: 2 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  legendBar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#F5A524' },
  legendLabel: { color: palette.muted, fontSize: 11, lineHeight: 14, fontWeight: '700' },
  severityHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  severityTitle: { color: palette.text, fontSize: 16, lineHeight: 22, fontWeight: '700', includeFontPadding: false },
  levelPill: { minHeight: 28, paddingHorizontal: 12, borderRadius: 14, justifyContent: 'center' },
  levelText: { fontSize: 14, lineHeight: 20, fontWeight: '800', includeFontPadding: false },
  severityValueRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 9, marginTop: 5 },
  severityValue: { color: palette.text, fontSize: 38, lineHeight: 48, fontWeight: '800', includeFontPadding: false },
  affected: { color: palette.muted, fontSize: 15, lineHeight: 21, includeFontPadding: false, flexShrink: 1 },
  scale: { marginTop: 11, height: 18, justifyContent: 'center' },
  scaleTrack: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 10, borderRadius: 5 },
  marker: {
    position: 'absolute', width: 18, height: 18, borderRadius: 9,
    borderWidth: 3, borderColor: palette.text, backgroundColor: palette.white,
  },
  scaleLabels: { flexDirection: 'row', gap: 4, marginTop: 4 },
  scaleLabel: { flex: 1, alignItems: 'center' },
  scaleName: { color: palette.text, fontSize: 12, lineHeight: 16, fontWeight: '700', textAlign: 'center' },
  scaleRange: { color: palette.muted, fontSize: 10.5, lineHeight: 15, textAlign: 'center', writingDirection: 'ltr' },
  treatment: {
    minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 14,
    borderRadius: 18, backgroundColor: palette.green, paddingVertical: 9, paddingHorizontal: 20,
  },
  treatmentText: { flex: 1, color: palette.white, fontSize: 17, lineHeight: 22, fontWeight: '800', includeFontPadding: false },
  notice: { borderRadius: 12, padding: 12, backgroundColor: palette.amber },
  noticeText: { color: palette.amberText, fontSize: 14, lineHeight: 21 },
  emptyState: { alignItems: 'center', paddingVertical: 36, gap: 6 },
  retry: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', marginTop: 6 },
  footer: { paddingTop: 12, backgroundColor: palette.white, borderTopWidth: 1, borderTopColor: palette.border },
  actions: { flexDirection: 'row', paddingHorizontal: 20, gap: 12 },
  outline: {
    minHeight: 54, borderRadius: 16, borderWidth: 1.5, borderColor: palette.green,
    alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 8,
  },
  another: { flex: 2 },
  share: { flex: 1, flexDirection: 'row', gap: 6 },
  outlineText: {
    color: palette.green, fontSize: 16, lineHeight: 22, fontWeight: '700',
    textAlign: 'center', flexShrink: 1, includeFontPadding: false,
  },
  pressed: { opacity: 0.8 },
  urduBody: { lineHeight: 31 },
  urduTitle: { lineHeight: 47, letterSpacing: 0 },
  urduNumber: { lineHeight: 55 },
});
