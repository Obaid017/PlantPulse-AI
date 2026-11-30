import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import MainHeader, { getFirstName } from '../components/MainHeader';
import PrimaryButton from '../components/PrimaryButton';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import translations from '../locales/scan';
import { prepareLeafPhoto } from '../services/imageProcessingService';
import { predictLeaf } from '../services/predictionService';
import { saveCompletedScan } from '../services/scanSaveService';
import AnalysingScreen from './AnalysingScreen';
import DiagnosisResultScreen from './DiagnosisResultScreen';

const palette = {
  background: '#F4F8F5',
  white: '#FFFFFF',
  green: '#16803C',
  mint: '#E6F4EA',
  text: '#1A2B20',
  muted: '#4A5C50',
  border: '#E3EAE4',
  frameBorder: '#ADC5B5',
  disabled: '#DFE8E1',
  disabledText: '#53665A',
};

const pickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: false,
  quality: 0.85,
};

function PhotoButton({ label, icon, onPress, disabled, secondary, font, urdu }) {
  const color = secondary ? palette.green : palette.white;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.photoButton,
        secondary && styles.galleryButton,
        (disabled || pressed) && styles.faded,
      ]}
    >
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.photoButtonText, { color }, font, urdu && styles.urduButtonText]}>{label}</Text>
    </Pressable>
  );
}

export default function ScanScreen({ navigation, route }) {
  const { session } = useAuth();
  const isFocused = useIsFocused();
  const { language, fonts, urdu } = useLanguage();
  const copy = translations[language];
  const operation = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [liveReport, setLiveReport] = useState(null);
  const [activity, setActivity] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [photoError, setPhotoError] = useState(false);
  const busy = activity !== null;
  const startFresh = route?.params?.resetScan;

  const resetScan = useCallback(() => {
    operation.current = null;
    setActivity(null);
    setAnalysis(null);
    setLiveReport(null);
    setPhoto(null);
  }, []);

  useEffect(() => {
    if (!startFresh) return;
    resetScan();
    navigation.setParams({ resetScan: false });
  }, [navigation, resetScan, startFresh]);

  const pickPhoto = useCallback(async (pick) => {
    if (operation.current) return;
    const request = {};
    operation.current = request;
    setActivity('photo');

    try {
      const result = await pick();
      if (!result || result.canceled || operation.current !== request) return;
      if (!result.assets?.length) throw new Error('The picker returned no photo.');

      const preparedPhoto = await prepareLeafPhoto(result.assets[0]);
      if (operation.current !== request) return;

      setPhoto(preparedPhoto);
    } catch {
      if (operation.current === request) {
        setPhotoError(true);
      }
    } finally {
      if (operation.current === request) {
        operation.current = null;
        setActivity(null);
      }
    }
  }, []);

  useEffect(() => {
    if (!photoError) return;
    Alert.alert(copy.photoUnavailable, copy.chooseAnother);
    setPhotoError(false);
  }, [copy, photoError]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      pickPhoto(ImagePicker.getPendingResultAsync);
    }
    return () => { operation.current = null; };
  }, [pickPhoto]);

  function takePhoto() {
    return pickPhoto(async () => {
      let permission = await ImagePicker.getCameraPermissionsAsync();
      if (!permission.granted && permission.canAskAgain) {
        permission = await ImagePicker.requestCameraPermissionsAsync();
      }
      if (permission.granted) return ImagePicker.launchCameraAsync(pickerOptions);

      if (permission.canAskAgain) {
        Alert.alert(copy.cameraPermission, copy.allowCamera);
      } else {
        Alert.alert(copy.cameraPermission, copy.cameraSettings, [
          { text: copy.cancel, style: 'cancel' },
          {
            text: copy.openSettings,
            onPress: () => Linking.openSettings().catch(() => {
              Alert.alert(copy.cameraPermission, copy.settingsUnavailable);
            }),
          },
        ]);
      }
      return null;
    });
  }

  async function checkPlant() {
    if (!photo || operation.current) return;
    const request = {};
    operation.current = request;
    setActivity('checking');
    setAnalysis({ error: null });

    let result;
    try {
      result = await predictLeaf(photo);
      if (operation.current !== request) return;
    } catch (error) {
      if (operation.current === request) {
        setAnalysis({ error: error?.message || '' });
      }
      return;
    } finally {
      if (operation.current === request) {
        operation.current = null;
        setActivity(null);
      }
    }

    const opened = {
      data: {
        ...result,
        images: { overlay: result.affected_overlay, heatmap: result.concentration_heatmap },
      },
      savedId: null,
      saveFailed: false,
    };
    setAnalysis(null);
    setLiveReport(opened);

    if (result.status === 'healthy' || result.status === 'diseased') {
      try {
        const saved = await saveCompletedScan(photo, result);
        if (saved?.id) {
          setLiveReport((current) => current === opened ? { ...current, savedId: saved.id } : current);
        }
      } catch {
        setLiveReport((current) => current === opened ? { ...current, saveFailed: true } : current);
      }
    }
  }

  function cancelAnalysis() {
    operation.current = null;
    setActivity(null);
    setAnalysis(null);
  }

  function closeReport() {
    setLiveReport(null);
  }

  return (
    <View style={[styles.screen, { direction: urdu ? 'rtl' : 'ltr' }]}>
      <MainHeader firstName={getFirstName(session?.user, language)} navigation={navigation} compact />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.heading, fonts.extraBold, urdu && styles.urduHeading]}>{copy.title}</Text>
        <Text style={[styles.description, fonts.regular, urdu && styles.urduBody]}>{copy.description}</Text>

        <View style={[styles.frame, photo && styles.photoFrame]}>
          {photo ? (
            <Image
              source={{ uri: photo.uri }}
              style={styles.preview}
              resizeMode="contain"
              accessible
              accessibilityLabel={copy.selectedPhoto}
            />
          ) : (
            <>
              <View pointerEvents="none" style={[styles.corner, styles.topLeft]} />
              <View pointerEvents="none" style={[styles.corner, styles.topRight]} />
              <View pointerEvents="none" style={[styles.corner, styles.bottomLeft]} />
              <View pointerEvents="none" style={[styles.corner, styles.bottomRight]} />
              <View style={styles.leafCircle}>
                <Ionicons name="leaf" size={29} color={palette.green} />
              </View>
              <Text style={[styles.placeholder, fonts.bold, urdu && styles.urduBody]}>{copy.previewPlaceholder}</Text>
            </>
          )}
        </View>

        <View style={styles.photoActions}>
          <PhotoButton
            label={photo ? copy.retake : copy.takePhoto}
            icon="camera-outline"
            onPress={takePhoto}
            disabled={busy}
            font={fonts.extraBold}
            urdu={urdu}
          />
          <PhotoButton
            label={copy.fromGallery}
            icon="image-outline"
            onPress={() => pickPhoto(() => ImagePicker.launchImageLibraryAsync(pickerOptions))}
            disabled={busy}
            secondary
            font={fonts.extraBold}
            urdu={urdu}
          />
        </View>
        {photo && (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => { if (!operation.current) resetScan(); }}
            style={styles.removeButton}
          >
            <Text style={[styles.removeText, fonts.bold, urdu && styles.urduBody]}>{copy.remove}</Text>
          </Pressable>
        )}
        {activity === 'photo' && (
          <Text accessibilityLiveRegion="polite" style={[styles.progressText, fonts.regular, urdu && styles.urduBody]}>{copy.preparing}</Text>
        )}

        <View style={styles.tipsCard}>
          <Text accessibilityRole="header" style={[styles.tipsTitle, fonts.extraBold, urdu && styles.urduBody]}>{copy.clearResult}</Text>
          <View style={styles.tips}>
            {copy.tips.map((tip) => (
              <View key={tip} style={styles.tip}>
                <View style={styles.tipIcon}>
                  <Ionicons name="checkmark" size={16} color={palette.green} />
                </View>
                <Text style={[styles.tipText, fonts.regular, urdu && styles.urduBody]}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>

        <PrimaryButton
          title={copy.checkDisease}
          disabled={!photo || busy}
          onPress={checkPlant}
          style={[styles.checkButton, !photo && styles.disabledButton]}
          textStyle={[styles.checkText, fonts.extraBold, urdu && styles.urduButtonText, !photo && styles.disabledText]}
        />
      </ScrollView>
      {isFocused && (analysis || liveReport) && (
        <Modal
          visible
          presentationStyle="fullScreen"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={liveReport ? closeReport : cancelAnalysis}
        >
          {liveReport ? (
            <DiagnosisResultScreen
              report={liveReport.data}
              savedId={liveReport.savedId}
              saveFailed={liveReport.saveFailed}
              onBack={closeReport}
              onCheckAnother={resetScan}
              onViewTreatment={(params) => navigation.getParent()?.navigate('Treatment', params)}
            />
          ) : (
            <AnalysingScreen photo={photo} error={analysis.error} onCancel={cancelAnalysis} onRetry={checkPlant} />
          )}
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  urduBody: { lineHeight: 31, writingDirection: 'rtl', letterSpacing: 0 },
  urduHeading: { lineHeight: 46, writingDirection: 'rtl', letterSpacing: 0 },
  urduButtonText: { lineHeight: 34, writingDirection: 'rtl' },
  screen: { flex: 1, backgroundColor: palette.background },
  scroll: { flex: 1 },
  content: {
    width: '100%', maxWidth: 580, alignSelf: 'center',
    paddingHorizontal: 20, paddingTop: 17, paddingBottom: 22,
  },
  heading: {
    color: palette.text, fontSize: 26, fontWeight: '800', lineHeight: 34,
    letterSpacing: -0.6, includeFontPadding: false,
  },
  description: { color: palette.muted, fontSize: 15.5, lineHeight: 21, marginTop: 4, includeFontPadding: false },
  frame: {
    minHeight: 216, marginTop: 14, padding: 24, overflow: 'hidden',
    borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 24, borderColor: palette.frameBorder,
    backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center', gap: 9,
  },
  photoFrame: { height: 216, padding: 0, borderStyle: 'solid', borderColor: palette.border },
  preview: { width: '100%', height: '100%' },
  corner: { position: 'absolute', width: 29, height: 29, borderColor: palette.green },
  topLeft: { top: 14, left: 14, borderTopWidth: 3.5, borderLeftWidth: 3.5, borderTopLeftRadius: 8 },
  topRight: { top: 14, right: 14, borderTopWidth: 3.5, borderRightWidth: 3.5, borderTopRightRadius: 8 },
  bottomLeft: { bottom: 14, left: 14, borderBottomWidth: 3.5, borderLeftWidth: 3.5, borderBottomLeftRadius: 8 },
  bottomRight: { bottom: 14, right: 14, borderBottomWidth: 3.5, borderRightWidth: 3.5, borderBottomRightRadius: 8 },
  leafCircle: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: palette.mint,
    justifyContent: 'center', alignItems: 'center',
  },
  placeholder: {
    color: palette.muted, fontSize: 16, fontWeight: '700', lineHeight: 22,
    textAlign: 'center', includeFontPadding: false,
  },
  photoActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  photoButton: {
    flex: 1, minHeight: 56, borderRadius: 16, paddingVertical: 9, paddingHorizontal: 10,
    flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center',
    backgroundColor: palette.green,
  },
  galleryButton: { backgroundColor: palette.white, borderWidth: 1.5, borderColor: palette.green },
  photoButtonText: { flexShrink: 1, fontSize: 16, fontWeight: '800', lineHeight: 22, textAlign: 'center', includeFontPadding: false },
  faded: { opacity: 0.65 },
  removeButton: { alignSelf: 'center', minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  removeText: { color: palette.green, fontSize: 15, fontWeight: '700' },
  tipsCard: {
    marginTop: 16, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 20,
    borderWidth: 1, borderColor: palette.border, backgroundColor: palette.white,
  },
  tipsTitle: { color: palette.text, fontSize: 17, fontWeight: '800', lineHeight: 22, includeFontPadding: false },
  tips: { gap: 10, marginTop: 8 },
  tip: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tipIcon: {
    height: 22, width: 22, borderRadius: 11, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  tipText: { flex: 1, color: palette.muted, fontSize: 15.5, lineHeight: 20, includeFontPadding: false },
  checkButton: {
    minHeight: 58, marginTop: 16, marginBottom: 0, borderRadius: 18,
    paddingVertical: 8, backgroundColor: palette.green,
  },
  checkText: { fontSize: 18, fontWeight: '800', lineHeight: 24, textAlign: 'center', includeFontPadding: false },
  disabledButton: { backgroundColor: palette.disabled, opacity: 1 },
  disabledText: { color: palette.disabledText },
  progressText: { marginTop: 8, color: palette.muted, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
