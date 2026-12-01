// Research-informed, non-prescriptive care information for groundnut farmers.
// Versioned so advice can later be reviewed, localized and stored as a scan snapshot.
// NEVER infer a spray dose from an image or from the percentage of one affected leaf.
export const CARE_GUIDE_VERSION = '2026-11-24.v1';

const leafSpotMedicine = 'A Pakistan-market example is FMC Soduku (chlorothalonil + tebuconazole). FMC Pakistan lists it for peanut leaf spot. This does not verify a dose or confirm separate early/late leaf-spot label claims. Before spraying, ask an authorized dealer or agriculture officer to check the current Pakistan groundnut label, timing, precautions and harvest waiting period.';

export const diseaseCare = {
  'early leaf spot': {
    name: 'Early Leaf Spot',
    cause: 'A leaf-spot fungus infects groundnut leaves. The fungus can survive in infected crop remains, while warm, wet weather helps new infections develop.',
    signs: 'Small brown leaf spots, often with a yellow ring. More spots may appear on lower leaves first.',
    spread: 'Rain splash, wind and long periods of wet leaves can help spores spread.',
    now: 'Check lower leaves and nearby plants today. Note whether fresh spots are appearing, especially after rain. If several plants are affected, seek a field-level assessment promptly.',
    prevent: 'Rotate groundnut with other crops, manage old infected crop remains after harvest, and use locally suitable disease-tolerant varieties when available.',
    medicine: leafSpotMedicine,
    followUp: 'Recheck the field within a few days and sooner if wet weather continues. Look for NEW spots and more affected plants; existing brown spots may not disappear.',
    whenToAsk: 'Ask an agriculture officer if spots spread to several plants, leaves start falling, or you need a decision about fungicide use.',
    sources: [
      'https://extension.okstate.edu/fact-sheets/foliar-diseases-of-peanuts',
      'https://ag.fmc.com/pk/en/products/fungicides/soduku',
    ],
  },
  'late leaf spot': {
    name: 'Late Leaf Spot',
    cause: 'A different leaf-spot fungus infects groundnut leaves. Spores can build up when the crop canopy stays damp, especially during humid or rainy conditions.',
    signs: 'Dark brown to nearly black spots. Check leaf undersides too; severe infection may cause early leaf fall.',
    spread: 'Spores can spread from infected leaves and crop remains through wind and rain. Dense, wet foliage increases risk.',
    now: 'Inspect several plants across the field, including lower leaves. If new spots are spreading or leaves are falling, contact a local agriculture officer without delay.',
    prevent: 'Avoid growing groundnut repeatedly in the same field, manage infected residues, use suitable varieties and monitor more often during rainy weather.',
    medicine: leafSpotMedicine,
    followUp: 'Inspect again within a few days. Record whether new leaves develop spots or more plants lose leaves; act earlier if spread is rapid.',
    whenToAsk: 'Seek prompt help if spots are increasing across the field, leaves fall, or a locally approved fungicide decision is needed.',
    sources: [
      'https://extension.okstate.edu/fact-sheets/foliar-diseases-of-peanuts',
      'https://ag.fmc.com/pk/en/products/fungicides/soduku',
    ],
  },
  rust: {
    name: 'Rust',
    cause: 'The rust fungus (Puccinia arachidis) infects groundnut plants. Moist weather helps infection and wind can carry spores to other plants.',
    signs: 'Tiny orange-brown, powdery raised spots, especially on the underside of leaves.',
    spread: 'Wind-borne spores can reach nearby plants and fields. Humid conditions can favor new infections.',
    now: 'Check the undersides of leaves on nearby plants today. Rust can spread quickly, so ask an agriculture officer for prompt field advice.',
    prevent: 'Inspect the crop regularly, especially during humid weather, and follow locally recommended disease-management and variety guidance.',
    medicine: 'A Pakistan-labeled fungicide specifically verified for groundnut rust has not yet been added to this guide. Do not assume every leaf-spot product controls rust. Ask a qualified agriculture officer to confirm a registered choice and its label.',
    followUp: 'Inspect again soon, especially after wet or humid weather. Watch for fresh powdery spots on additional plants.',
    whenToAsk: 'Seek prompt field advice whenever rust is suspected, especially if several plants have powdery orange-brown pustules.',
    sources: [
      'https://apps.lucidcentral.org/ppp/text/web_full/entities/peanut_rust_034.htm',
      'https://extension.okstate.edu/fact-sheets/foliar-diseases-of-peanuts',
    ],
  },
  'alternaria leaf spot': {
    name: 'Alternaria Leaf Spot',
    cause: 'Alternaria fungi can cause spots and blighted areas on groundnut leaves. Humid weather and wet foliage may favor disease development.',
    signs: 'Irregular brown spots or dark damaged areas. Similar-looking leaf damage can have other causes, so check several leaves.',
    spread: 'Fungal spores may spread under favorable wet, humid conditions; infected plant material may contribute to future disease pressure.',
    now: 'Check more leaves and nearby plants. Do not select a chemical only from the photo: confirm the symptoms with a local agriculture officer if damage is spreading.',
    prevent: 'Use healthy seed, maintain good crop hygiene, manage infected remains, and avoid repeated groundnut planting in the same field.',
    medicine: 'No Pakistan-verified groundnut Alternaria fungicide label has been approved for automatic recommendation in this guide. A local agriculture officer should confirm the diagnosis and labeled product before any application.',
    followUp: 'Check the crop again in a few days. Compare fresh spots on neighboring leaves rather than relying only on the old damaged areas.',
    whenToAsk: 'Get expert help if symptoms spread quickly, leaf tips die back, or the diagnosis is uncertain.',
    sources: [
      'https://www.plantix.net/en/library/plant-diseases/100184/alternaria-leaf-spot-peanut/',
      'https://www.apsnet.org/edcenter/resources/commonnames/Pages/Peanut.aspx',
    ],
  },
  healthy: {
    name: 'Healthy Leaf',
    cause: 'The model did not identify one of its trained diseases in this photo. This does not guarantee that the entire field is disease-free.',
    signs: 'No recognized disease signs in this photographed leaf.',
    spread: 'There is no confirmed disease in this scan. Continue to watch for new spots on other plants.',
    now: 'Keep checking a few plants across the field, not just one leaf.',
    prevent: 'Use healthy seed, rotate crops, keep the field well managed, and inspect leaves regularly during wet weather.',
    medicine: 'No fungicide is recommended solely because a scanned leaf appears healthy.',
    followUp: 'Scan again if you see new spots, powdery rust pustules or unusual leaf loss.',
    whenToAsk: 'Ask an agriculture officer if the plant looks unhealthy even though the model says healthy.',
    sources: [
      'https://extension.okstate.edu/fact-sheets/foliar-diseases-of-peanuts',
    ],
  },
};

export function getDiseaseCare(diseaseName) {
  const key = String(diseaseName || '')
    .toLowerCase()
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (key === 'healthy leaf' || key === 'healthy') return diseaseCare.healthy;
  if (key === 'alternaria' || key === 'alternaria leaf spot') return diseaseCare['alternaria leaf spot'];
  if (key === 'early leaf spot') return diseaseCare['early leaf spot'];
  if (key === 'late leaf spot') return diseaseCare['late leaf spot'];
  if (key === 'rust') return diseaseCare.rust;
  return null;
}

export function getAffectedLeafNote(level) {
  const urgent = ['moderate', 'severe'].includes(String(level || '').toLowerCase());
  return urgent
    ? 'Much of this scanned leaf looks discolored. Inspect the whole field promptly; a leaf percentage alone does not decide spraying.'
    : 'This percentage describes only the photographed leaf, not the whole field. Check nearby plants for new spots.';
}
