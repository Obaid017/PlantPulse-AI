import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import { getDiseaseCare } from '../data/diseaseCare';
import { getSeverityRule, normalizeDiseaseName, SEVERITY_LEVELS } from '../data/severityRules';
import { useAppFonts } from '../context/FontContext';
import reportCopy from '../locales/report';
import copy from '../locales/treatment';
import { fetchTreatmentCatalog } from '../services/recommendationService';

const palette = {
  white: '#FFFFFF',
  background: '#F4F8F5',
  border: '#E3EAE4',
  mint: '#E6F4EA',
  green: '#16803C',
  darkGreen: '#123B25',
  text: '#1A2B20',
  body: '#34483D',
  muted: '#4A5C50',
  amber: '#FFF6E0',
  amberText: '#40300F',
  amberDot: '#F5A524',
};

function guidanceText(catalogText, localText) {
  return catalogText?.trim() || localText?.trim();
}

function GuidanceRow({ icon, title, text, fonts }) {
  return (
    <View style={[styles.row, !text && styles.headingRow]}>
      <View style={styles.iconTile}>
        <Ionicons name={icon} size={23} color={palette.green} />
      </View>
      <View style={styles.rowCopy}>
        <Text accessibilityRole="header" style={[styles.rowTitle, fonts.extraBold]}>
          {title}
        </Text>
        {text && <Text style={[styles.body, fonts.regular]}>{text}</Text>}
      </View>
    </View>
  );
}

function formatQuantity(source, field) {
  const quantity = source[`${field}_quantity`];
  if (quantity == null) return copy.notSpecified;

  const kind = source[`${field}_quantity_kind`];
  const maximum = source[`${field}_quantity_max`];
  const unit = source[`${field}_unit`];
  const basis = source[`${field}_basis`];
  const amount = {
    range: `${quantity}–${maximum}`,
    minimum: `At least ${quantity}`,
    maximum: `Up to ${quantity}`,
  }[kind] ?? quantity;
  return `${amount} ${unit}/${basis}`;
}

const rateAmount = String.raw`\d+(?:\.\d+)?(?:\s*[-–]\s*\d+(?:\.\d+)?)?\s*(?:mL|L|g|kg)\s*/\s*ha\b`;
const startOfRate = new RegExp(`^${rateAmount}`);
const betweenRates = new RegExp(`([.;])\\s+(?=${rateAmount})`, 'g');

function getMedicineRates(example) {
  const options = example.medicine_quantity_options_en?.trim();
  if (!options) return [{ amount: formatQuantity(example, 'medicine') }];

  const rows = options.replace(betweenRates, '$1\n').split(/\r?\n/).filter((line) => line.trim()).map((line) => {
    const text = line.trim();
    const amount = text.match(startOfRate)?.[0];
    return { amount, condition: amount ? text.slice(amount.length).trim() : text };
  });
  // Keep unfamiliar source text together so wrapping or splitting cannot detach a condition.
  return rows.every(({ amount }) => amount) ? rows : [{ condition: options }];
}

function ProductDetails({ example, fonts }) {
  const isTrial = example.source_type === 'research';

  return (
    <View style={styles.productDetails}>
      {!!example.conditions_en && <Text style={[styles.detailText, fonts.regular]}>{example.conditions_en}</Text>}
      {!!example.precautions_en && <Text style={[styles.detailText, fonts.regular]}>{example.precautions_en}</Text>}
      {/^https:\/\//i.test(example.source_url) && (
        <Text
          accessibilityRole="link"
          style={[styles.sourceLink, fonts.bold]}
          onPress={() => Linking.openURL(example.source_url).catch(() => Alert.alert(copy.sourceUnavailable))}
        >
          {isTrial ? copy.openResearch : copy.openLabel}
        </Text>
      )}
    </View>
  );
}

function SupplyRow({ title, value, fonts }) {
  return (
    <View style={styles.supplyRow}>
      <Text style={[styles.detailTitle, fonts.bold]}>{title}</Text>
      <Text style={[styles.detailText, fonts.regular]}>{value}</Text>
    </View>
  );
}

function MedicineDetails({ example, fonts }) {
  const [expanded, setExpanded] = useState(false);
  const medicine = example.medicines;
  const formulation = medicine.formulation_details || medicine.active_ingredient;
  const rates = getMedicineRates(example);

  return (
    <View style={styles.medicineDetails}>
      <View>
        <Text style={[styles.medicineName, fonts.extraBold]}>{medicine.brand_name}</Text>
        {!!formulation && <Text style={[styles.detailText, fonts.regular]}>{copy.activeIngredient}{formulation}</Text>}
      </View>
      <View style={styles.rateList}>
        <Text accessibilityRole="header" style={[styles.detailTitle, fonts.bold]}>{copy.medicineQuantity}</Text>
        <Text style={[styles.detailText, fonts.regular]}>{copy.exampleNote}</Text>
        {rates.map(({ amount, condition }, index) => (
          <View key={index} style={styles.rateRow}>
            {!!amount && <Text style={[styles.rateAmount, fonts.bold]}>{amount}</Text>}
            {!!condition && <Text style={[styles.detailText, fonts.regular]}>{condition}</Text>}
          </View>
        ))}
      </View>
      {example.water_quantity != null && (
        <SupplyRow title={copy.waterQuantity} value={formatQuantity(example, 'water')} fonts={fonts} />
      )}
      {!!example.additional_ingredient_en && (
        <SupplyRow title={copy.additionalIngredient} value={example.additional_ingredient_en} fonts={fonts} />
      )}
      {!!example.display_conditions_en && (
        <Text style={[styles.detailText, fonts.regular]}>{example.display_conditions_en}</Text>
      )}
      <View style={styles.unitGuide}>
        <Text accessibilityRole="header" style={[styles.detailTitle, fonts.bold]}>{copy.unitGuide}</Text>
        {copy.units.map((line) => (
          <Text key={line} style={[styles.detailText, fonts.regular]}>{line}</Text>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        aria-expanded={expanded}
        onPress={() => setExpanded((open) => !open)}
        style={styles.detailsToggle}
      >
        <Text style={[styles.detailsLabel, fonts.bold]}>{copy.productDetails}</Text>
        <Ionicons accessible={false} name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={palette.green} />
      </Pressable>
      {expanded && <ProductDetails example={example} fonts={fonts} />}
    </View>
  );
}

export default function TreatmentScreen({ navigation, route }) {
  const { diseaseName, status, severityLevel, severityPercent } = route.params || {};
  const healthy = status === 'healthy';
  const disease = typeof diseaseName === 'string' ? diseaseName.trim() : '';
  const reportedLevel = typeof severityLevel === 'string' ? severityLevel.trim() : '';
  const level = SEVERITY_LEVELS.find((item) => item.toLowerCase() === reportedLevel.toLowerCase());
  const percent = severityPercent == null || String(severityPercent).trim() === '' ? null : Number(severityPercent);
  const affected = Number.isFinite(percent) && percent >= 0 && percent <= 100 ? percent : null;
  const normalizedDisease = normalizeDiseaseName(disease);
  const localRule = status === 'diseased' && affected > 0 && level ? getSeverityRule(normalizedDisease, level) : null;
  const diseaseKey = healthy ? 'healthy' : localRule ? normalizedDisease : '';

  const insets = useSafeAreaInsets();
  const fonts = useAppFonts();
  const [catalog, setCatalog] = useState(null);

  useEffect(() => {
    if (!diseaseKey) return;
    let active = true;
    fetchTreatmentCatalog(diseaseKey, level)
      .catch(() => null)
      .then((data) => {
        if (active) setCatalog({ diseaseKey, level, data });
      });
    return () => { active = false; };
  }, [diseaseKey, level]);

  const catalogMatches = catalog?.diseaseKey === diseaseKey && catalog?.level === level;
  const matchingCatalog = catalogMatches ? catalog.data : null;
  const localCare = diseaseKey ? getDiseaseCare(diseaseKey) : null;
  const catalogCare = matchingCatalog?.disease;
  const catalogRule = matchingCatalog?.rule;
  const today = guidanceText(catalogRule?.action_en ?? catalogCare?.general_action_en, localRule?.action) ||
    localCare?.now || copy.treatmentFallback;
  const about = healthy ? copy.healthyAbout : [
    guidanceText(catalogCare?.cause_en, localCare?.cause),
    guidanceText(catalogCare?.symptoms_en, localCare?.signs),
  ].filter(Boolean).join(' ') || copy.aboutFallback;
  const prevention = guidanceText(catalogCare?.prevention_en, localCare?.prevent) || copy.preventionFallback;
  const followUp = guidanceText(catalogRule?.follow_up_en ?? catalogCare?.general_follow_up_en, localRule?.followUp) ||
    localCare?.followUp || copy.checkAgainFallback;
  const medicineExample = localRule && matchingCatalog?.example;
  const medicineStatus = catalogMatches ? copy.medicineUnavailable : copy.loadingMedicine;

  const affectedText = affected == null ? null : new Intl.NumberFormat('en', {
    style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2,
  }).format(affected / 100);
  const summaryName = healthy ? reportCopy.healthy :
    localRule ? catalogCare?.name_en || localCare?.name || disease : reportCopy.uncertain;
  const summaryDetail = healthy ? reportCopy.noDisease :
    localRule ? `${reportCopy.levels[level]} · ${copy.affectedArea(affectedText)}` : copy.noSeverity;
  const backToReport = () => navigation.goBack();

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.white} />
      <View style={[styles.header, { paddingTop: Math.max(40, insets.top + 12) }]}>
        <View style={[styles.column, styles.headerRow]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={reportCopy.back}
            onPress={backToReport}
            style={styles.back}
          >
            <Ionicons name="chevron-back" size={25} color={palette.darkGreen} />
          </Pressable>
          <Text accessibilityRole="header" style={[styles.title, fonts.extraBold]}>{copy.title}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.column, styles.content, { paddingBottom: Math.max(16, insets.bottom + 8) },
        ]}
      >
        <View style={styles.summary}>
          <View style={styles.summaryDot} />
          <Text style={[styles.summaryText, fonts.regular]}>
            <Text style={[styles.summaryName, fonts.bold]}>{summaryName}</Text>
            {' · '}{summaryDetail}
          </Text>
        </View>

        <View style={[styles.card, styles.guidance]}>
          <GuidanceRow icon="leaf-outline" title={copy.today} text={today} fonts={fonts} />
          <GuidanceRow icon="information-circle-outline" title={copy.about} text={about} fonts={fonts} />
          {localRule && (
            <View style={styles.medicineSection}>
              <GuidanceRow
                icon="water-outline"
                title={copy.medicine}
                text={medicineExample ? null : medicineStatus}
                fonts={fonts}
              />
              {medicineExample && <MedicineDetails example={medicineExample} fonts={fonts} />}
            </View>
          )}
          <GuidanceRow icon="shield-outline" title={copy.prevention} text={prevention} fonts={fonts} />
          <GuidanceRow icon="calendar-outline" title={copy.followUp} text={followUp} fonts={fonts} />
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            title={copy.backToReport}
            onPress={backToReport}
            style={styles.backButton}
            textStyle={[styles.backButtonText, fonts.extraBold]}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  header: { paddingBottom: 10, backgroundColor: palette.white, borderBottomWidth: 1, borderBottomColor: palette.border },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  back: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: '#EFF4F0',
    alignItems: 'center', justifyContent: 'center',
  },
  title: {
    flex: 1, color: palette.darkGreen, fontSize: 20, lineHeight: 26,
    fontWeight: '800', letterSpacing: -0.5, includeFontPadding: false,
  },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, gap: 14, paddingTop: 16 },
  summary: {
    minHeight: 70, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16,
    backgroundColor: palette.amber, flexDirection: 'row', gap: 10, alignItems: 'center',
  },
  summaryDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.amberDot },
  summaryText: { flex: 1, color: palette.amberText, fontSize: 15.5, lineHeight: 21, includeFontPadding: false },
  summaryName: { fontWeight: '700' },
  card: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 20 },
  guidance: { padding: 17, gap: 20 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  headingRow: { alignItems: 'center' },
  iconTile: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: palette.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  rowCopy: { flex: 1 },
  rowTitle: { color: palette.text, fontSize: 17, lineHeight: 22, fontWeight: '800', includeFontPadding: false },
  body: { color: palette.body, fontSize: 15.5, lineHeight: 22, marginTop: 3, includeFontPadding: false },
  medicineSection: { gap: 10 },
  medicineDetails: { gap: 10 },
  medicineName: { color: palette.darkGreen, fontSize: 18, lineHeight: 24, includeFontPadding: false },
  detailTitle: { color: palette.text, fontSize: 15, lineHeight: 20, includeFontPadding: false },
  detailText: { color: palette.muted, fontSize: 14, lineHeight: 20, includeFontPadding: false },
  rateList: { gap: 6 },
  rateRow: { backgroundColor: palette.mint, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, gap: 2 },
  rateAmount: { color: palette.darkGreen, fontSize: 17, lineHeight: 22, includeFontPadding: false },
  supplyRow: { borderTopWidth: 1, borderTopColor: palette.border, paddingTop: 8, gap: 2 },
  unitGuide: { backgroundColor: palette.background, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, gap: 2 },
  detailsToggle: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailsLabel: { color: palette.green, fontSize: 15.5, flexShrink: 1 },
  productDetails: { borderTopWidth: 1, borderTopColor: palette.border, paddingTop: 10, gap: 5 },
  sourceLink: { color: palette.green, fontSize: 15.5, marginTop: 5, textDecorationLine: 'underline' },
  footer: { marginTop: 'auto', paddingTop: 10 },
  backButton: { backgroundColor: palette.green, minHeight: 58, marginVertical: 0, borderRadius: 18, paddingVertical: 8 },
  backButtonText: { fontSize: 18, fontWeight: '800', lineHeight: 24, textAlign: 'center', includeFontPadding: false },
});
