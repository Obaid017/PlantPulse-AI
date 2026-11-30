import React from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Brand from './Brand';
import copy from '../locales/home';

const fontAssets = {
  JakartaRegular: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
  JakartaBold: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
  JakartaExtraBold: require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
};

const fontStyles = {
  regular: { fontFamily: 'JakartaRegular' },
  bold: { fontFamily: 'JakartaBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'JakartaExtraBold', fontWeight: 'normal' },
};

export function useMainFonts() {
  const [fontsLoaded] = useFonts(fontAssets);
  return fontsLoaded ? fontStyles : {};
}

export function getFirstName(user) {
  const fullName = user?.user_metadata?.full_name;
  return (typeof fullName === 'string' && fullName.trim().split(/\s+/)[0]) || copy.farmer;
}

export default function MainHeader({ firstName, fonts, navigation, compact = false }) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const initial = Array.from(firstName)[0].toUpperCase();

  return (
    <View style={[
      styles.header,
      { paddingTop: Math.max(compact ? 38 : 42, insets.top + 8), paddingBottom: compact ? 6 : 10 },
    ]}>
      {isFocused && <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />}
      <View style={styles.headerRow}>
        <Brand groundnut titleStyle={fonts.extraBold} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.openProfile(firstName)}
          onPress={() => navigation.navigate('Profile')}
          style={styles.profile}
        >
          <Text numberOfLines={1} style={[styles.profileName, fonts.bold]}>{firstName}</Text>
          <View style={styles.avatar}>
            <Text numberOfLines={1} style={[styles.initial, fonts.extraBold]}>{initial}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: '#FFFFFF', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E3EAE4' },
  headerRow: {
    width: '100%', maxWidth: 580, alignSelf: 'center',
    minHeight: 42, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 20, gap: 12,
  },
  profile: { minHeight: 44, maxWidth: '38%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  profileName: { flexShrink: 1, color: '#1A2B20', fontSize: 16, fontWeight: '700', includeFontPadding: false },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F4EA',
    alignItems: 'center', justifyContent: 'center',
  },
  initial: { color: '#16803C', fontSize: 18, fontWeight: '800', includeFontPadding: false },
});
