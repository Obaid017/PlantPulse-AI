import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../constants/colors';
import { useLanguage } from '../context/LanguageContext';
import historyTranslations from '../locales/history';
import reportTranslations from '../locales/report';

export default function RecentScanCard({ scan, onPress }) {
  const { language, urdu, fonts, englishFonts } = useLanguage();
  const copy = historyTranslations[language];
  const reportCopy = reportTranslations[language];
  const healthy = scan.status === 'healthy';
  const diseaseName = !healthy && scan.disease_name;
  const title = diseaseName || (healthy ? reportCopy.healthy : reportCopy.uncertain);
  const locale = urdu ? 'ur-PK' : 'en-PK';
  const parsedDate = new Date(scan.created_at);
  const date = scan.created_at && Number.isFinite(parsedDate.getTime()) ? parsedDate.toLocaleDateString(locale, {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : copy.dateUnavailable;
  const percent = scan.severity_percent == null ? NaN : Number(scan.severity_percent);
  const area = Number.isFinite(percent)
    ? copy.affected(new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(percent / 100))
    : copy.areaUnavailable;
  const localizedLine = urdu && { lineHeight: 30, writingDirection: 'rtl' };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${date}`}
      accessibilityHint={copy.openReport}
      style={({ pressed }) => ({
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 19,
        padding: 16,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{
        width: 49, height: 49, borderRadius: 15,
        backgroundColor: healthy ? colors.lightGreen : '#FFF0E9',
        alignItems: 'center', justifyContent: 'center', marginEnd: 12,
      }}>
        <Ionicons
          name={healthy ? 'checkmark-circle-outline' : 'leaf-outline'}
          color={healthy ? colors.green : colors.red} size={25}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[
          { color: colors.text, fontSize: 17, fontWeight: '800' },
          diseaseName ? englishFonts.extraBold : fonts.extraBold,
          diseaseName && urdu ? { textAlign: 'right', writingDirection: 'ltr' } : localizedLine,
        ]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[{ color: colors.muted, fontSize: 13, marginTop: 4 }, fonts.regular, localizedLine]}>
          {date}
        </Text>
        <Text style={[{ color: healthy ? colors.green : colors.warning, fontSize: 13, marginTop: 5, fontWeight: '700' }, fonts.bold, localizedLine]}>
          {healthy ? reportCopy.noDisease : area}
        </Text>
      </View>
      <Ionicons name={urdu ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.muted} />
    </Pressable>
  );
}
