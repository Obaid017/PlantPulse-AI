import React, { createContext, useContext } from 'react';
import { useFonts } from 'expo-font';

const fontAssets = {
  JakartaRegular: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
  JakartaSemibold: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
  JakartaBold: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
  JakartaExtraBold: require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
};

const appFonts = {
  regular: { fontFamily: 'JakartaRegular' },
  semibold: { fontFamily: 'JakartaSemibold', fontWeight: 'normal' },
  bold: { fontFamily: 'JakartaBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'JakartaExtraBold', fontWeight: 'normal' },
};

const systemFonts = {
  regular: { fontWeight: '400' },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  extraBold: { fontWeight: '800' },
};

const FontContext = createContext(systemFonts);

export function FontProvider({ children }) {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  if (!fontsLoaded && !fontError) return null;

  return (
    <FontContext.Provider value={fontsLoaded ? appFonts : systemFonts}>
      {children}
    </FontContext.Provider>
  );
}

export function useAppFonts() {
  return useContext(FontContext);
}
