// Pakistan-market fungicide leads with explicitly stated crop-evidence limits.
// Product names are NOT prescriptions. No automatic dose, interval or spray timing.
export const medicineCatalogVersion = '2026-11-24.v1';

export const medicines = {
  soduku: {
    name: 'Soduku SC',
    manufacturer: 'FMC Pakistan',
    active: 'Chlorothalonil 10.5% + Tebuconazole 31.5%',
    evidence: 'peanut_leaf_spot_manufacturer',
    source: 'https://ag.fmc.com/pk/en/products/fungicides/soduku',
    note: 'FMC Pakistan lists peanut leaf spot. Confirm the EXACT product pack label, specific disease, crop stage and directions before any spray.',
  },
  nativo: {
    name: 'Nativo 75 WG',
    manufacturer: 'Bayer',
    active: 'Tebuconazole + Trifloxystrobin',
    evidence: 'pakistan_extension_reference_not_label',
    source: 'https://barichakwal.punjab.gov.pk/system/files/Groundnut%20report_1.pdf',
    note: 'Mentioned for groundnut leaf spot by BARI Chakwal. The CURRENT Pakistan pack label for groundnut use has not been verified here; do not copy the historic research dose.',
  },
  greenopas: {
    name: 'Greenopas 17% SE',
    manufacturer: 'Jaffer Agro Services',
    active: 'Refer to current pack label',
    evidence: 'pakistan_product_rust_general_not_groundnut',
    source: 'https://www.jaffer.com/jaspl/product/131/greenopas-17-se/',
    note: 'A Pakistan-market product advertised for rust and leaf spots generally. Its GROUNDNUT RUST approval is NOT verified. Do not apply to groundnut based on this listing.',
  },
  evito: {
    name: 'Evito 48% SC',
    manufacturer: 'UPL Pakistan',
    active: 'Fluoxastrobin',
    evidence: 'pakistan_product_other_crop_not_groundnut',
    source: 'https://pk.uplcorp.com/product-details/evito',
    note: 'UPL Pakistan lists Alternaria on soybean and rust on other crops, NOT groundnut. This is a market reference only and must not be used on groundnut without approved crop labeling.',
  },
};

const diseaseOptions = {
  'early leaf spot': ['soduku', 'nativo'],
  'late leaf spot': ['soduku', 'nativo'],
  rust: ['greenopas'],
  'alternaria leaf spot': ['evito'],
};

export function getMedicineCandidates(diseaseName) {
  const normalized = String(diseaseName || '').toLowerCase().replace(/[_-]/g, ' ').trim();
  const key = normalized === 'alternaria' ? 'alternaria leaf spot' : normalized;
  return (diseaseOptions[key] || []).map(id => ({ id, ...medicines[id] }));
}

export const generalSpraySafety = 'Never increase dose because a leaf has a higher severity %. Spray only when justified by field inspection and the latest Pakistan-approved groundnut label. Follow the label for dose, dilution, timing, protective clothing, spray interval, re-entry, harvest waiting period and resistance rotation. Do not mix or repeat chemicals without instructions.';
