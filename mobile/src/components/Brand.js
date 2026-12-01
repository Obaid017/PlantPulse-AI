import React from 'react';
import { Image, StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../constants/colors';
import copy from '../locales/auth';

export default function Brand({ small = false, groundnut = false, titleStyle }) {
  if (groundnut) {
    return (
      <View style={styles.groundnut}>
        <Image source={require('../assets/welcome-mark.png')} accessible={false} style={styles.logo} />
        <Text style={[styles.title, titleStyle]} numberOfLines={1}>{copy.brand}</Text>
      </View>
    );
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
      <View style={{ width: small ? 42 : 54, height: small ? 42 : 54, backgroundColor: colors.green, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 }}>
        <Ionicons name="leaf-outline" color={colors.lime} size={small ? 24 : 31} />
      </View>
      <View>
        <Text style={{ color: colors.forest, fontSize: small ? 24 : 28, fontWeight: '800' }}>PlantPulse <Text style={{ color: '#60914E' }}>AI</Text></Text>
        <Text style={{ color: colors.muted, fontSize: 11, letterSpacing: 1, fontWeight: '600' }}>GROUNDNUT CARE ASSISTANT</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  groundnut: { flexShrink: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38 },
  title: {
    flexShrink: 1, color: '#123B25', fontSize: 19, fontWeight: '800',
    letterSpacing: -0.5, lineHeight: 24, includeFontPadding: false, writingDirection: 'ltr',
  },
});
