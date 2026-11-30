import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import { getDiseaseCare } from '../data/diseaseCare';
import { getSeverityRule, normalizeDiseaseName, SEVERITY_LEVELS } from '../data/severityRules';
import { useLanguage } from '../context/LanguageContext';
import reportTranslations from '../locales/report';
import translations from '../locales/treatment';
import { fetchTreatmentCatalog } from '../services/recommendationService';

const palette = {
  white: '#FFFFFF',
  background: '#F4F8F5',
  border: '#E3EAE4',
  mint: '#E6F4EA',
  green: '#16803C',
  darkGreen: '#123B25',
  text: '#1A2B20',
  body: '#34483D',
  muted: '#4A5C50',
  amber: '#FFF6E0',
  amberText: '#40300F',
  amberDot: '#F5A524',
};

function guidanceText(language, catalogText, localText) {
  return catalogText?.[language]?.trim() || localText?.[language]?.trim() ||
    catalogText?.en?.trim() || localText?.en?.trim();
}

function GuidanceRow({ icon, title, text, fonts, urdu }) {
  const { englishFonts } = useLanguage();
  const englishFallback = urdu && !/\p{Script=Arabic}/u.test(text);
  return (
    <View style={styles.row}>
      <View style={styles.iconTile}>
        <Ionicons name={icon} size={23} color={palette.green} />
      </View>
      <View style={styles.rowCopy}>
        <Text accessibilityRole="header" style={[styles.rowTitle, fonts.extraBold, urdu && styles.urduBody]}>
          {title}
        </Text>
        <Text style={[
          styles.body, englishFallback ? englishFonts.regular : fonts.regular,
          urdu && (englishFallback ? styles.ltrCopy : styles.urduBody),
        ]}>{text}</Text>
      </View>
    </View>
  );
}

export default function TreatmentScreen({ navigation, route }) {
  const { diseaseName, status = 'diseased', severityLevel, severityPercent } = route.params || {};
  const healthy = status === 'healthy';
  const disease = typeof diseaseName === 'string' ? diseaseName.trim() : '';
  const reportedLevel = typeof severityLevel === 'string' ? severityLevel.trim() : '';
  const level = SEVERITY_LEVELS.find((item) => item.toLowerCase() === reportedLevel.toLowerCase());
  const percent = severityPercent == null || String(severityPercent).trim() === '' ? null : Number(severityPercent);
  const affected = Number.isFinite(percent) && percent >= 0 && percent <= 100 ? percent : null;
  const hasDiagnosis = healthy || (status === 'diseased' && disease && affected > 0);
  const diseaseKey = hasDiagnosis ? normalizeDiseaseName(healthy ? 'healthy' : disease) : '';

  const insets = useSafeAreaInsets();
  const { language, urdu, fonts, englishFonts } = useLanguage();
  const [catalog, setCatalog] = useState(null);

  useEffect(() => {
    if (!diseaseKey) return;
    let active = true;
    fetchTreatmentCatalog(diseaseKey, level).then((data) => {
      if (active) setCatalog({ diseaseKey, level, data });
    }).catch(() => {
      // The bundled guide remains available offline.
    });
    return () => { active = false; };
  }, [diseaseKey, level]);

  const copy = translations[language];
  const reportCopy = reportTranslations[language];
  const localizedBody = urdu && styles.urduBody;

  const matchingCatalog = catalog?.diseaseKey === diseaseKey && catalog?.level === level ? catalog.data : null;
  const localCare = diseaseKey ? getDiseaseCare(diseaseKey) : null;
  const localRule = diseaseKey && level ? getSeverityRule(diseaseKey, level) : null;

  const treatment = guidanceText(language, matchingCatalog?.rule?.action, localRule?.action) ||
    guidanceText(language, null, localCare?.now) || copy.treatmentFallback;
  const prevention = guidanceText(language, matchingCatalog?.disease?.prevent, localCare?.prevent) || copy.preventionFallback;
  const checkAgain = guidanceText(language, matchingCatalog?.rule?.followUp, localRule?.followUp) ||
    guidanceText(language, null, localCare?.followUp) || copy.checkAgainFallback;

  const affectedText = affected == null ? null : new Intl.NumberFormat(urdu ? 'ur-PK' : 'en', {
    style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2,
  }).format(affected / 100);
  const summaryName = healthy ? reportCopy.healthy : disease || reportCopy.uncertain;
  const summaryDetail = healthy && !reportedLevel && affected == null ? reportCopy.noDisease : [
    level ? reportCopy.levels[level] : reportedLevel || copy.noSeverity,
    affectedText ? copy.affectedArea(affectedText) : copy.noAffectedArea,
  ].join(copy.severitySeparator);
  const backToReport = () => navigation.goBack();

  return (
    <View style={[styles.screen, urdu && styles.rtl]}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.white} />
      <View style={[styles.header, { paddingTop: Math.max(40, insets.top + 12) }]}>
        <View style={[styles.column, styles.headerRow]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={reportCopy.back}
            onPress={backToReport}
            style={styles.back}
          >
            <Ionicons name={urdu ? 'chevron-forward' : 'chevron-back'} size={25} color={palette.darkGreen} />
          </Pressable>
          <Text accessibilityRole="header" style={[styles.title, fonts.extraBold, localizedBody]}>{copy.title}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.column, styles.content, { paddingBottom: Math.max(16, insets.bottom + 8) },
        ]}
      >
        <View style={styles.summary}>
          <View style={styles.summaryDot} />
          <Text style={[styles.summaryText, fonts.regular, localizedBody]}>
            <Text style={[styles.summaryName, !healthy && disease ? englishFonts.bold : fonts.bold]}>{summaryName}</Text>
            {' · '}{summaryDetail}
          </Text>
        </View>

        <View style={[styles.card, styles.guidance]}>
          <GuidanceRow icon="water-outline" title={copy.treatment} text={treatment} fonts={fonts} urdu={urdu} />
          <GuidanceRow icon="shield-outline" title={copy.prevention} text={prevention} fonts={fonts} urdu={urdu} />
          <GuidanceRow icon="calendar-outline" title={copy.checkAgain} text={checkAgain} fonts={fonts} urdu={urdu} />
        </View>

        <View style={[styles.card, styles.note]}>
          <Ionicons name="information-circle-outline" size={20} color={palette.green} />
          <Text style={[styles.noteText, fonts.regular, localizedBody]}>{copy.safety}</Text>
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            title={copy.backToReport}
            onPress={backToReport}
            style={styles.backButton}
            textStyle={[styles.backButtonText, fonts.extraBold, localizedBody]}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  rtl: { direction: 'rtl' },
  ltrCopy: { textAlign: 'right', writingDirection: 'ltr' },
  header: { paddingBottom: 10, backgroundColor: palette.white, borderBottomWidth: 1, borderBottomColor: palette.border },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  back: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: '#EFF4F0',
    alignItems: 'center', justifyContent: 'center',
  },
  title: {
    flex: 1, color: palette.darkGreen, fontSize: 20, lineHeight: 26,
    fontWeight: '800', letterSpacing: -0.5, includeFontPadding: false,
  },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, gap: 14, paddingTop: 16 },
  summary: {
    minHeight: 70, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16,
    backgroundColor: palette.amber, flexDirection: 'row', gap: 10, alignItems: 'center',
  },
  summaryDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.amberDot },
  summaryText: { flex: 1, color: palette.amberText, fontSize: 15.5, lineHeight: 21, includeFontPadding: false },
  summaryName: { fontWeight: '700' },
  card: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 20 },
  guidance: { padding: 17, gap: 20 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconTile: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  rowCopy: { flex: 1 },
  rowTitle: { color: palette.text, fontSize: 17, lineHeight: 22, fontWeight: '800', includeFontPadding: false },
  body: { color: palette.body, fontSize: 15.5, lineHeight: 22, marginTop: 3, includeFontPadding: false },
  note: { minHeight: 70, flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 16 },
  noteText: { flex: 1, color: palette.muted, fontSize: 14.5, lineHeight: 20, includeFontPadding: false },
  footer: { marginTop: 'auto', paddingTop: 10 },
  backButton: { backgroundColor: palette.green, minHeight: 58, marginVertical: 0, borderRadius: 18, paddingVertical: 8 },
  backButtonText: { fontSize: 18, fontWeight: '800', lineHeight: 24, textAlign: 'center', includeFontPadding: false },
  urduBody: { lineHeight: 33, letterSpacing: 0, textAlign: 'right', writingDirection: 'rtl' },
});
