import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import translations from '../locales/learn';

export default function PhotoTips({ language = 'en', fonts = {} }) {
  const copy = translations[language];
  const localizedLine = language === 'ur' && styles.urduLine;
  const numbers = new Intl.NumberFormat(language === 'ur' ? 'ur-PK' : 'en');

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Ionicons name="bulb-outline" size={20} color="#16803C" />
        <Text accessibilityRole="header" style={[styles.title, fonts.extraBold, localizedLine]}>{copy.photoTips}</Text>
      </View>
      {copy.tips.map((tip, index) => (
        <View key={tip} style={styles.row}>
          <Text style={[styles.body, fonts.regular, localizedLine]}>{numbers.format(index + 1)}.</Text>
          <Text style={[styles.body, styles.tip, fonts.regular, localizedLine]}>{tip}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 10, padding: 14, gap: 5, backgroundColor: '#FFFFFF', borderColor: '#E3EAE4', borderWidth: 1, borderRadius: 18 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  title: { flex: 1, color: '#1A2B20', fontSize: 16, lineHeight: 22, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 7 },
  body: { color: '#4A5C50', fontSize: 14, lineHeight: 20 },
  tip: { flex: 1 },
  urduLine: { lineHeight: 30, writingDirection: 'rtl' },
});
