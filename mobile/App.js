import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { FontProvider } from './src/context/FontContext';
import RootNavigator from './src/navigation/RootNavigator';
import colors from './src/constants/colors';

export default function App() {
  return (
    <SafeAreaProvider style={styles.root}>
      <FontProvider>
        <AuthProvider>
          <NavigationContainer direction="ltr">
            <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
            <RootNavigator />
          </NavigationContainer>
        </AuthProvider>
      </FontProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, direction: 'ltr' },
});
