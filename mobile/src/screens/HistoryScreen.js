import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import HistoryScanCard from '../components/HistoryScanCard';
import MainHeader, { getFirstName, useMainFonts } from '../components/MainHeader';
import { useAuth } from '../context/AuthContext';
import { SEVERITY_LEVELS } from '../data/severityRules';
import { languageKey } from '../locales/language';
import translations from '../locales/history';
import reportTranslations from '../locales/report';
import { getHistoryPage } from '../services/scanHistoryService';

const palette = {
  background: '#F4F8F5',
  white: '#FFFFFF',
  border: '#E3EAE4',
  chipBorder: '#D2DDD5',
  green: '#16803C',
  mint: '#E6F4EA',
  text: '#1A2B20',
  muted: '#4A5C50',
};
const filters = ['All', ...SEVERITY_LEVELS];
const pageSize = 24;

const urduFontAssets = {
  NastaliqRegular: require('@expo-google-fonts/noto-nastaliq-urdu/400Regular/NotoNastaliqUrdu_400Regular.ttf'),
  NastaliqBold: require('@expo-google-fonts/noto-nastaliq-urdu/700Bold/NotoNastaliqUrdu_700Bold.ttf'),
};
const urduFonts = {
  regular: { fontFamily: 'NastaliqRegular' },
  bold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
  extraBold: { fontFamily: 'NastaliqBold', fontWeight: 'normal' },
};

function ListMessage({ icon, title, description, action, onPress, fonts, localizedLine }) {
  return (
    <View style={[styles.column, styles.item]}>
      <View style={styles.message}>
        <View style={styles.messageIcon}>
          <Ionicons name={icon} size={24} color={palette.green} />
        </View>
        <Text accessibilityRole="header" style={[styles.messageTitle, fonts.extraBold, localizedLine]}>{title}</Text>
        {description && <Text style={[styles.messageDescription, fonts.regular, localizedLine]}>{description}</Text>}
        <Pressable accessibilityRole="button" onPress={onPress} style={styles.messageAction}>
          <Text style={[styles.actionText, fonts.bold, localizedLine]}>{action}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function HistoryScreen({ navigation }) {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const englishFonts = useMainFonts();
  const [urduFontsLoaded] = useFonts(urduFontAssets);
  const [language, setLanguage] = useState(null);
  const [filter, setFilter] = useState('All');
  const [feed, setFeed] = useState(null);
  const request = useRef(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(languageKey).then((preference) => {
      if (active) setLanguage(preference === 'ur' ? 'ur' : 'en');
    }).catch(() => {
      if (active) setLanguage('en');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (language) navigation.setOptions({ tabBarLabel: translations[language].title });
  }, [language, navigation]);

  const loadPage = useCallback(async (previous = null) => {
    if (!userId || (previous && request.current)) return;

    const token = {};
    request.current = token;
    const offset = previous?.offset ?? 0;
    const mode = previous ? 'more' : 'first';
    setFeed((current) => {
      const sameFeed = current?.userId === userId && current.filter === filter;
      return {
        ...(sameFeed ? current : { scans: [], loaded: false }),
        userId, filter, loading: mode, error: null,
      };
    });

    try {
      const page = await getHistoryPage(userId, { offset, limit: pageSize, severity: filter === 'All' ? null : filter });
      if (request.current !== token) return;
      const existing = previous?.scans ?? [];
      const seen = new Set(existing.map(({ id }) => id));
      setFeed({
        userId,
        filter,
        scans: [...existing, ...page.filter(({ id }) => !seen.has(id))],
        offset: offset + page.length,
        hasMore: page.length === pageSize,
        revision: previous?.revision ?? token,
        loaded: true,
        loading: null,
        error: null,
      });
    } catch {
      if (request.current === token) {
        setFeed((current) => ({ ...current, loading: null, error: mode }));
      }
    } finally {
      if (request.current === token) request.current = null;
    }
  }, [userId, filter]);

  useFocusEffect(useCallback(() => {
    loadPage();
    return () => { request.current = null; };
  }, [loadPage]));

  if (!language) return <View style={styles.screen} />;

  const copy = translations[language];
  const reportCopy = reportTranslations[language];
  const urdu = language === 'ur';
  const fonts = urdu ? (urduFontsLoaded ? urduFonts : {}) : englishFonts;
  const localizedLine = urdu && styles.urduLine;
  const firstName = getFirstName(session?.user);
  const currentFeed = feed?.userId === userId && feed?.filter === filter ? feed : null;
  const scans = currentFeed?.scans ?? [];
  const initialLoading = Boolean(userId) && (!currentFeed || (!currentFeed.loaded && currentFeed.loading === 'first'));
  const refreshing = currentFeed?.loading === 'first' && currentFeed.loaded;
  const allSelected = filter === 'All';
  const refresh = () => loadPage();
  const loadMore = () => {
    if (currentFeed?.hasMore && !currentFeed.loading && !currentFeed.error) loadPage(currentFeed);
  };

  const loadError = (more = false) => (
    <ListMessage
      icon="cloud-offline-outline"
      title={more ? copy.moreError : copy.loadError}
      action={copy.retry}
      onPress={more ? () => loadPage(currentFeed) : refresh}
      fonts={fonts}
      localizedLine={localizedLine}
    />
  );

  const loadingIndicator = (
    <ActivityIndicator accessibilityLabel={copy.loading} color={palette.green} style={styles.loading} />
  );

  return (
    <View style={[styles.screen, urdu && styles.rtl]}>
      <MainHeader firstName={firstName} fonts={fonts} navigation={navigation} />
      <FlatList
        style={styles.scroll}
        contentContainerStyle={styles.content}
        data={scans}
        keyExtractor={(scan) => String(scan.id)}
        initialNumToRender={8}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[palette.green]} />}
        ListHeaderComponent={(
          <View style={styles.column}>
            <View style={styles.heading}>
              <Text accessibilityRole="header" style={[styles.title, fonts.extraBold, urdu && styles.urduTitle]}>
                {copy.title}
              </Text>
              <Text style={[styles.description, fonts.regular, localizedLine]}>{copy.description}</Text>
            </View>
            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              style={urdu && styles.rtl}
              contentContainerStyle={styles.filters}
            >
              {filters.map((value) => {
                const selected = value === filter;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setFilter(value)}
                    style={[styles.chip, selected && styles.selectedChip]}
                  >
                    <Text style={[styles.chipText, fonts.bold, localizedLine, selected && styles.selectedText]}>
                      {value === 'All' ? copy.all : reportCopy.levels[value]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            {currentFeed?.error === 'first' && scans.length > 0 && loadError()}
          </View>
        )}
        renderItem={({ item }) => (
          <View style={[styles.column, styles.item]}>
            <HistoryScanCard
              scan={item}
              language={language}
              fonts={fonts}
              imageRevision={currentFeed?.revision}
              onPress={() => navigation.getParent()?.navigate('SavedScanDetail', { scanId: item.id })}
            />
          </View>
        )}
        ListEmptyComponent={initialLoading ? loadingIndicator : currentFeed?.error ? loadError() : (
          <ListMessage
            icon={allSelected ? 'leaf-outline' : 'filter-outline'}
            title={allSelected ? copy.noScans : copy.noMatches}
            description={allSelected ? copy.noScansHelp : copy.noMatchesHelp}
            action={allSelected ? copy.checkLeaf : copy.showAll}
            onPress={allSelected ? () => navigation.navigate('Scan') : () => setFilter('All')}
            fonts={fonts}
            localizedLine={localizedLine}
          />
        )}
        ListFooterComponent={currentFeed?.loading === 'more' ? loadingIndicator : currentFeed?.error === 'more' ? loadError(true) : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  rtl: { direction: 'rtl' },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: 20 },
  column: { width: '100%', maxWidth: 580, alignSelf: 'center' },
  heading: { paddingHorizontal: 20, paddingTop: 18 },
  title: {
    color: palette.text, fontSize: 26, fontWeight: '800', lineHeight: 34,
    letterSpacing: -0.6, includeFontPadding: false,
  },
  description: { marginTop: 4, color: palette.muted, fontSize: 15.5, lineHeight: 21, includeFontPadding: false },
  filters: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 13, gap: 8 },
  chip: {
    minHeight: 44, minWidth: 56, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 18,
    paddingVertical: 6, borderColor: palette.chipBorder, backgroundColor: palette.white,
    alignItems: 'center', justifyContent: 'center',
  },
  selectedChip: { backgroundColor: palette.green, borderColor: palette.green },
  chipText: { color: '#33473A', fontSize: 16, fontWeight: '700', lineHeight: 22, includeFontPadding: false },
  selectedText: { color: palette.white },
  item: { paddingHorizontal: 20, marginBottom: 10 },
  loading: { paddingVertical: 24 },
  message: {
    alignItems: 'center', padding: 17, gap: 5, borderRadius: 18,
    borderWidth: 1, borderColor: palette.border, backgroundColor: palette.white,
  },
  messageIcon: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  messageTitle: { color: palette.text, fontSize: 17, lineHeight: 22, fontWeight: '800', textAlign: 'center' },
  messageDescription: { color: palette.muted, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  messageAction: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  actionText: { color: palette.green, fontSize: 15, lineHeight: 22, fontWeight: '700', textAlign: 'center' },
  urduTitle: { lineHeight: 45, letterSpacing: 0 },
  urduLine: { lineHeight: 31 },
});
