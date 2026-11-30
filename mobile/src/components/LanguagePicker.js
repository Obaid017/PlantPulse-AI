import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import translations from '../locales/welcome';

export default function LanguagePicker({ visible, language, onClose, onSelect, fontsByLanguage }) {
  const urdu = language === 'ur';

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View accessibilityViewIsModal style={[styles.picker, { direction: urdu ? 'rtl' : 'ltr' }]}>
          <Text accessibilityRole="header" style={[styles.title, fontsByLanguage[language]?.bold, urdu && styles.urduTitle]}>
            {translations[language].chooseLanguage}
          </Text>
          {Object.entries(translations).map(([code, option]) => {
            const selected = code === language;
            return (
              <Pressable
                key={code}
                accessibilityRole="radio"
                accessibilityLabel={option.languageName}
                accessibilityState={{ checked: selected }}
                onPress={() => onSelect(code)}
                style={[styles.option, selected && styles.selected]}
              >
                <Text style={[styles.optionText, fontsByLanguage[code]?.bold, code === 'ur' && styles.urduOption]}>
                  {option.languageName}
                </Text>
                <View style={[styles.radio, selected && styles.checked]} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#123B2566' },
  picker: { width: '100%', maxWidth: 360, padding: 20, gap: 10, borderRadius: 20, backgroundColor: '#FFFFFF' },
  title: { color: '#123B25', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  urduTitle: { lineHeight: 36, textAlign: 'right' },
  option: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E3EAE4',
  },
  selected: { borderColor: '#16803C', backgroundColor: '#E6F4EA' },
  optionText: { color: '#1A2B20', fontSize: 16, fontWeight: '700' },
  urduOption: { lineHeight: 32, writingDirection: 'rtl' },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: '#16803C' },
  checked: { borderWidth: 5 },
});
