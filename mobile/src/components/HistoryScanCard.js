import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SEVERITY_LEVELS } from '../data/severityRules';
import { useLanguage } from '../context/LanguageContext';
import translations from '../locales/history';
import reportTranslations from '../locales/report';
import { getSavedScanImageUrl } from '../services/scanSaveService';

const badgeColors = {
  Low: { backgroundColor: '#E1F4E8', color: '#176535' },
  Mild: { backgroundColor: '#EDF5C9', color: '#526407' },
  Moderate: { backgroundColor: '#FFF0CD', color: '#794E00' },
  Severe: { backgroundColor: '#FCE2DC', color: '#A33224' },
  healthy: { backgroundColor: '#E6F4EA', color: '#16803C' },
  unknown: { backgroundColor: '#EEF3EF', color: '#4A5C50' },
};

function formatScanDate(value, locale, copy) {
  const date = value ? new Date(value) : null;
  if (!date || !Number.isFinite(date.getTime())) return copy.dateUnavailable;

  const today = new Date();
  if (date.toDateString() === today.toDateString()) return copy.today;
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return copy.yesterday;

  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() === today.getFullYear() ? {} : { year: 'numeric' }),
  });
}

export default function HistoryScanCard({ scan, onPress, imageRevision }) {
  const { language, fonts, englishFonts, urdu } = useLanguage();
  const copy = translations[language];
  const reportCopy = reportTranslations[language];
  const locale = urdu ? 'ur-PK' : 'en-GB';
  const localizedLine = urdu && styles.urduLine;

  const healthy = scan.status === 'healthy';
  const severity = String(scan.severity_level ?? '').trim().toLowerCase();
  const level = SEVERITY_LEVELS.find((item) => item.toLowerCase() === severity);
  const badge = healthy ? copy.healthyBadge : reportCopy.levels[level] ?? copy.unknownSeverity;
  const badgeStyle = badgeColors[healthy ? 'healthy' : level ?? 'unknown'];
  const namedDisease = !healthy && Boolean(scan.disease_name);
  const title = namedDisease ? scan.disease_name : (healthy ? reportCopy.healthy : reportCopy.uncertain);
  const date = formatScanDate(scan.created_at, locale, copy);
  const percent = scan.severity_percent == null || scan.severity_percent === '' ? null : Number(scan.severity_percent);
  const affected = Number.isFinite(percent) && percent >= 0 && percent <= 100
    ? new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(percent / 100)
    : null;
  const detail = healthy ? reportCopy.noDisease : (affected ? copy.affected(affected) : copy.areaUnavailable);
  const imagePath = scan.original_image_path;
  const [thumbnail, setThumbnail] = useState(null);

  useEffect(() => {
    if (!imagePath) return;
    let active = true;
    getSavedScanImageUrl(imagePath).then((url) => {
      if (active) setThumbnail({ path: imagePath, url });
    });
    return () => { active = false; };
  }, [imagePath, imageRevision]);

  const imageUrl = thumbnail?.path === imagePath ? thumbnail?.url : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, date, badge, detail].join(', ')}
      accessibilityHint={copy.openReport}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.thumbnail}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="cover"
            accessible={false}
            onError={() => setThumbnail((current) => current?.url === imageUrl ? { ...current, url: null } : current)}
          />
        ) : (
          <Ionicons name="leaf" color="#16803C" size={29} />
        )}
      </View>
      <View style={styles.copy}>
        <View style={styles.heading}>
          <Text style={[
            styles.title, namedDisease ? englishFonts.extraBold : fonts.extraBold,
            urdu && (namedDisease ? styles.latinName : styles.urduLine),
          ]} numberOfLines={2}>{title}</Text>
          <Text style={[styles.date, fonts.bold, localizedLine]}>{date}</Text>
        </View>
        <View style={styles.details}>
          <View style={[styles.badge, { backgroundColor: badgeStyle.backgroundColor }]}>
            <Text style={[styles.badgeText, { color: badgeStyle.color }, fonts.extraBold, localizedLine]}>{badge}</Text>
          </View>
          <Text style={[styles.detail, fonts.regular, localizedLine]}>{detail}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 86, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 11,
    backgroundColor: '#FFFFFF', borderColor: '#E3EAE4', borderWidth: 1, borderRadius: 18,
  },
  pressed: { opacity: 0.8 },
  thumbnail: {
    width: 62, height: 62, borderRadius: 14, overflow: 'hidden',
    backgroundColor: '#DCEFE3', alignItems: 'center', justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  copy: { flex: 1, minWidth: 0 },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, justifyContent: 'space-between' },
  title: {
    flex: 1, color: '#1A2B20', fontSize: 16, fontWeight: '800', lineHeight: 21,
    includeFontPadding: false,
  },
  date: {
    maxWidth: '43%', color: '#4A5C50', fontSize: 13.5, fontWeight: '700', lineHeight: 20,
    includeFontPadding: false,
  },
  details: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, rowGap: 4, marginTop: 6 },
  badge: { borderRadius: 12, paddingHorizontal: 10, minHeight: 22, justifyContent: 'center' },
  badgeText: { fontSize: 13, fontWeight: '800', lineHeight: 18, includeFontPadding: false },
  detail: { flexShrink: 1, color: '#4A5C50', fontSize: 14, lineHeight: 19, includeFontPadding: false },
  urduLine: { lineHeight: 32, writingDirection: 'rtl' },
  latinName: { textAlign: 'right', writingDirection: 'ltr' },
});
