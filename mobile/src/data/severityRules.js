// Early-action guidance, NOT pesticide treatment thresholds.
// One photographed leaf's color-based severity is not field-level incidence.
// Each of the 16 disease × severity combinations has a distinct action.
export const RULES_VERSION = '2026-11-24.2';
export const SEVERITY_LEVELS = ['Low', 'Mild', 'Moderate', 'Severe'];

export const severityRules = {
  'early leaf spot': {
    Low: {
      priority: 'watch', 
      action: 'Check lower leaves and nearby plants today. Mark any new spots and inspect again after rain.',
      followUp: 'Recheck within a few days; look for NEW spots, not just the old brown marks.',
    },
    Mild: {
      priority: 'prompt',
      action: 'Inspect several locations in the field for increasing spots. Ask an agriculture officer whether protective treatment is needed.',
      followUp: 'Keep a simple record of new spots and affected plants; inspect more often in humid weather.',
    },
    Moderate: {
      priority: 'urgent',
      action: 'Arrange a prompt field assessment. Check how many plants and lower leaves are affected; protect healthy growth using verified local advice.',
      followUp: 'Watch for fresh lesions or leaf fall and seek help promptly if the area of infection increases.',
    },
    Severe: {
      priority: 'urgent',
      action: 'Seek urgent agricultural assessment. Evaluate crop-wide leaf loss and whether remaining healthy foliage can be protected.',
      followUp: 'Monitor the remaining healthy foliage; damaged spots do not turn green again after treatment.',
    },
  },
  'late leaf spot': {
    Low: {
      priority: 'prompt',
      action: 'Check lower leaves throughout the field today; late leaf spot can build up during prolonged damp weather.',
      followUp: 'Inspect again after wet weather and watch for new dark spots on surrounding plants.',
    },
    Mild: {
      priority: 'prompt',
      action: 'Inspect many plants and check whether spots are spreading or leaves dropping. Discuss approved protection promptly if spread is confirmed.',
      followUp: 'Recheck soon for fresh spots and early leaf fall, especially after rainy days.',
    },
    Moderate: {
      priority: 'urgent',
      action: 'Seek prompt field-level advice to protect remaining green leaves and review whether an approved fungicide is needed.',
      followUp: 'Track new infections and leaf loss across several parts of the field.',
    },
    Severe: {
      priority: 'urgent',
      action: 'Request urgent crop assessment. Widespread leaf fall may require a different management decision than early leaf spot symptoms.',
      followUp: 'Review whether new leaves are becoming infected; severe old damage cannot be repaired.',
    },
  },
  rust: {
    Low: {
      priority: 'prompt',
      action: 'Check leaf undersides on several nearby plants immediately for orange powdery spots. Rust can spread quickly by wind.',
      followUp: 'Check neighboring plants soon, particularly during humid weather.',
    },
    Mild: {
      priority: 'urgent',
      action: 'Contact a local agriculture officer promptly; inspect several parts of the crop and confirm rust before choosing a labeled product.',
      followUp: 'Track newly affected plants and powdery pustules on leaf undersides.',
    },
    Moderate: {
      priority: 'urgent',
      action: 'Arrange urgent rust assessment. Ask about protecting healthy foliage with a Pakistan-approved groundnut-rust product if available.',
      followUp: 'Monitor rapid spread and leaf loss. Do not assume a leaf-spot spray controls rust.',
    },
    Severe: {
      priority: 'urgent',
      action: 'Seek immediate field-level guidance on extensive rust, crop stage and protection of remaining healthy plants.',
      followUp: 'Check remaining green plants for new rust pustules; treatment cannot restore dead leaf tissue.',
    },
  },
  'alternaria leaf spot': {
    Low: {
      priority: 'watch',
      action: 'Compare more leaves today. Similar-looking spots can have other causes; mark the locations of fresh damage.',
      followUp: 'Recheck for new spots in a few days, particularly after prolonged damp weather.',
    },
    Mild: {
      priority: 'prompt',
      action: 'Inspect surrounding plants and confirm symptoms before any chemical decision. Ask a local expert if spots increase.',
      followUp: 'Record new dark areas and whether more plants are affected.',
    },
    Moderate: {
      priority: 'urgent',
      action: 'Get prompt diagnosis to rule out other damage and review field hygiene and protection of healthy leaves.',
      followUp: 'Inspect new growth and leaf tips for worsening symptoms.',
    },
    Severe: {
      priority: 'urgent',
      action: 'Request urgent agricultural review. Severe discoloration may have several causes and needs field confirmation.',
      followUp: 'Track new damage, leaf loss and remaining healthy growth.',
    },
  },
};

export function normalizeDiseaseName(value) {
  const key = String(value || '').toLowerCase()
    .replace(/[_-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (key === 'alternaria') return 'alternaria leaf spot';
  return key;
}

export function getSeverityRule(diseaseName, severityLevel) {
  const disease = normalizeDiseaseName(diseaseName);
  const level = SEVERITY_LEVELS.find(
    item => item.toLowerCase() === String(severityLevel || '').toLowerCase()
  );
  return severityRules[disease]?.[level] || null;
}

export function evaluateFieldRisk(field, diseaseName, severityLevel) {
  const rule = getSeverityRule(diseaseName, severityLevel);
  const disease = normalizeDiseaseName(diseaseName);
  const many = field.spread === 'many';
  const rain = field.wetWeather === 'yes';
  const alreadySprayed = field.previousSpray === 'yes';

  const needsPromptHelp =
    many || rule?.priority === 'urgent' ||
    (disease === 'rust' && rain);

  return {
    needsPromptHelp,
    messages: [
      ...(many ? ['Several plants have symptoms: request a whole-field assessment promptly.'] : []),
      ...(rain ? ['Recent wet weather may favor fungal spread. Inspect nearby plants more often.'] : []),
      ...(alreadySprayed ? ['You have already sprayed: check the product and date with an expert. Do not repeat or mix sprays without label instructions.'] : []),
    ],
  };
}
