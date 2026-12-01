import { supabase } from './supabaseClient';
import { getSeverityRule, normalizeDiseaseName, SEVERITY_LEVELS } from '../data/severityRules';

// Older catalogs still provide care, and the screen has a bundled offline guide.
export async function fetchTreatmentCatalog(diseaseName, severityLevel) {
  if (!supabase) return null;

  const diseaseCode = normalizeDiseaseName(diseaseName);
  const healthy = diseaseCode === 'healthy';
  if (!healthy && !getSeverityRule(diseaseCode, severityLevel)) return null;

  const level = SEVERITY_LEVELS.find((item) => item.toLowerCase() === String(severityLevel).toLowerCase());
  const [diseaseResult, ruleResult] = await Promise.all([
    supabase.from('diseases').select().eq('code', diseaseCode).maybeSingle(),
    healthy ? null : supabase.from('severity_recommendations')
      .select().eq('disease_code', diseaseCode).eq('severity_level', level).maybeSingle(),
  ]);

  const disease = diseaseResult.data;
  const rule = ruleResult?.data;
  let example = null;
  if (rule?.example_medicine_id && rule.example_reference_key) {
    const { data } = await supabase.from('medicine_use_references')
      // Read the row so catalogs seeded before display_conditions_en still work.
      .select('*, medicines(brand_name, formulation_details, active_ingredient)')
      .eq('disease_code', diseaseCode)
      .eq('medicine_id', rule.example_medicine_id)
      .eq('reference_key', rule.example_reference_key)
      .eq('verification_status', 'reference_only')
      .in('source_type', ['research', 'product_label'])
      .maybeSingle();
    example = data?.medicines ? data : null;
  }

  return { disease, rule, example };
}
