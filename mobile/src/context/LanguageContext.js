import React, { createContext, useContext } from 'react';
import { useFonts } from 'expo-font';

const LanguageContext = createContext(null);

const fontAssets = {
  JakartaRegular: require('@expo-google-fonts/plus-jakarta-sans/400Regular/PlusJakartaSans_400Regular.ttf'),
  JakartaSemibold: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
  JakartaBold: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
  JakartaExtraBold: require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
};

const englishFonts = {
  regular: { fontFamily: 'JakartaRegular' },
  semibold: { fontFamily: 'JakartaSemibold', fontWeight: 'normal' },
  bold: { fontFamily: 'JakartaBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'JakartaExtraBold', fontWeight: 'normal' },
};

export function LanguageProvider({ children }) {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  if (!fontsLoaded && !fontError) return null;

  const fonts = fontsLoaded ? englishFonts : {};
  return (
    <LanguageContext.Provider value={{
      language: 'en',
      urdu: false,
      fonts,
      englishFonts: fonts,
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
