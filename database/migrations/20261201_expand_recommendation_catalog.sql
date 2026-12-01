-- Farmer care and medicine references from docs/recommendations (2026-12-01).
-- All seeded quantities are source examples. They do not establish local approval.
begin;

alter table public.diseases
  add column if not exists symptoms_en text,
  add column if not exists symptoms_ur text,
  add column if not exists symptoms_source_url text,
  add column if not exists general_action_en text,
  add column if not exists general_action_ur text,
  add column if not exists general_follow_up_en text,
  add column if not exists general_follow_up_ur text;

-- Keep one medicine row per existing product ID. Populate this optional field
-- with the exact formulation, including each active ingredient's concentration.
alter table public.medicines
  add column if not exists formulation_details text;

create table if not exists public.medicine_use_references (
  medicine_id text not null references public.medicines(id),
  disease_code text not null references public.diseases(code),
  -- Keep a stable key for each distinct source and application case.
  reference_key text not null check (btrim(reference_key) <> ''),
  source_type text not null check (source_type in (
    'product_label', 'manufacturer_listing', 'extension_reference', 'research', 'market_listing'
  )),
  source_url text not null check (btrim(source_url) <> ''),
  source_locator text,
  region_code text check (region_code ~ '^[A-Z]{2}$'),
  source_subregion text,
  -- Preserve the crop and disease names used in the source. The disease_code
  -- above links a reference to a diagnosis and does not establish a crop claim.
  source_crop text,
  source_disease text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'reference_only', 'verified_label')),
  registration_reference text,
  reviewed_on date,
  medicine_quantity numeric,
  medicine_quantity_max numeric,
  medicine_quantity_kind text,
  medicine_unit text,
  medicine_basis text,
  water_quantity numeric,
  water_quantity_max numeric,
  water_quantity_kind text,
  water_unit text,
  water_basis text,
  additional_ingredient_en text,
  additional_ingredient_ur text,
  conditions_en text,
  conditions_ur text,
  precautions_en text,
  precautions_ur text,
  primary key (medicine_id, disease_code, reference_key),
  constraint medicine_use_diseased_only check (disease_code <> 'healthy'),
  constraint medicine_use_verified_label_evidence check (
    verification_status <> 'verified_label' or (
      source_type = 'product_label'
      and region_code is not null
      and lower(btrim(source_crop)) is not distinct from 'groundnut'
      and nullif(btrim(source_disease), '') is not null
      and nullif(btrim(source_locator), '') is not null
      and nullif(btrim(registration_reference), '') is not null
      and reviewed_on is not null
    )
  ),
  constraint medicine_use_medicine_quantity_check check (
    (
      medicine_quantity is null and medicine_quantity_max is null and medicine_quantity_kind is null
      and medicine_unit is null and medicine_basis is null
    )
    or (
      medicine_quantity is not null
      and medicine_quantity > 0 and medicine_quantity < 'Infinity'::numeric
      and nullif(btrim(medicine_unit), '') is not null
      and nullif(btrim(medicine_basis), '') is not null
      and medicine_quantity_kind is not null
      and (
        (medicine_quantity_kind in ('fixed', 'minimum', 'maximum') and medicine_quantity_max is null)
        or (
          medicine_quantity_kind = 'range' and medicine_quantity_max is not null
          and medicine_quantity_max > medicine_quantity and medicine_quantity_max < 'Infinity'::numeric
        )
      )
    )
  ),
  constraint medicine_use_water_quantity_check check (
    (
      water_quantity is null and water_quantity_max is null and water_quantity_kind is null
      and water_unit is null and water_basis is null
    )
    or (
      water_quantity is not null
      and water_quantity > 0 and water_quantity < 'Infinity'::numeric
      and nullif(btrim(water_unit), '') is not null
      and water_quantity_kind is not null
      and (
        (water_quantity_kind in ('fixed', 'minimum', 'maximum') and water_quantity_max is null)
        or (
          water_quantity_kind = 'range' and water_quantity_max is not null
          and water_quantity_max > water_quantity and water_quantity_max < 'Infinity'::numeric
        )
      )
    )
  )
);

create index if not exists medicine_use_references_disease_code_idx
  on public.medicine_use_references (disease_code);

alter table public.medicine_use_references
  add column if not exists medicine_quantity_options_en text,
  add column if not exists display_conditions_en text;

alter table public.severity_recommendations
  add column if not exists example_medicine_id text,
  add column if not exists example_reference_key text;

alter table public.medicine_use_references enable row level security;
revoke all on public.medicine_use_references from public, anon, authenticated;
grant select on public.medicine_use_references to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'medicine_use_references'
      and policyname = 'Farmers read medicine use references'
  ) then
    create policy "Farmers read medicine use references"
      on public.medicine_use_references for select to authenticated
      using (
        exists (select 1 from public.medicines where id = medicine_use_references.medicine_id)
        and exists (select 1 from public.diseases where code = medicine_use_references.disease_code)
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.severity_recommendations'::regclass
      and conname = 'severity_recommendation_medicine_example'
  ) then
    alter table public.severity_recommendations
      add constraint severity_recommendation_medicine_example
      foreign key (example_medicine_id, disease_code, example_reference_key)
      references public.medicine_use_references (medicine_id, disease_code, reference_key);
  end if;
end $$;

-- Add symptoms without overwriting copy maintained in Supabase.
with symptoms(code, en, ur, url) as (
  values
    ('early leaf spot',
     'Look for small brown spots, often with a yellow ring, on the lower leaves.',
     'نچلے پتوں پر چھوٹے بھورے دھبے دیکھیں۔ ان کے گرد اکثر پیلا حلقہ ہوتا ہے۔',
     'https://content.ces.ncsu.edu/early-leaf-spot-of-peanut-1'),
    ('late leaf spot',
     'Look for dark brown or black spots. Check the leaf undersides. Leaves may fall as the disease spreads.',
     'گہرے بھورے یا کالے دھبے دیکھیں۔ پتوں کے نیچے بھی دیکھیں۔ بیماری پھیلنے پر پتے گر سکتے ہیں۔',
     'https://www.aces.edu/blog/topics/crop-production/foliar-diseases-of-peanuts/'),
    ('rust',
     'Look for small, raised orange-brown spots with a dusty surface, especially under the leaves.',
     'پتوں کے نیچے چھوٹے ابھرے ہوئے نارنجی بھورے دھبے دیکھیں۔ ان پر پاؤڈر جیسی تہہ ہو سکتی ہے۔',
     'https://www.aces.edu/blog/topics/crop-production/foliar-diseases-of-peanuts/'),
    ('alternaria leaf spot',
     'Look for brown spots or irregular dark patches. Other problems can look similar.',
     'بھورے دھبے یا بے ترتیب گہرے نشان دیکھیں۔ دوسری بیماریوں میں بھی ایسے نشان ہو سکتے ہیں۔',
     'https://agritech.tnau.ac.in/org_farm/orgfarm_prac_agri_groundnut_diseases.html')
)
update public.diseases as disease
set symptoms_en = symptoms.en, symptoms_ur = symptoms.ur, symptoms_source_url = symptoms.url
from symptoms
where disease.code = symptoms.code
  and disease.symptoms_en is null and disease.symptoms_ur is null and disease.symptoms_source_url is null;

update public.diseases
set general_action_en = 'Check several plants across the field today.',
    general_action_ur = 'آج کھیت کے مختلف حصوں میں چند پودے چیک کریں۔',
    general_follow_up_en = 'Check again if new spots appear or leaves start falling.',
    general_follow_up_ur = 'نئے دھبے نظر آئیں یا پتے گرنے لگیں تو دوبارہ چیک کریں۔'
where code = 'healthy'
  and general_action_en is null and general_action_ur is null
  and general_follow_up_en is null and general_follow_up_ur is null;

update public.medicines
set formulation_details = active_ingredient
where id = 'soduku'
  and source_url = 'https://ag.fmc.com/pk/en/products/fungicides/soduku'
  and active_ingredient = 'Chlorothalonil 10.5% + Tebuconazole 31.5%'
  and formulation_details is null;

-- Carry forward the catalog's historical sources as reference records.
-- Match existing IDs and URLs so a manually replaced source is not reclassified.
-- Every rate and water quantity remains null. A source alone is not verification.
with sources(medicine_id, disease_code, reference_key, source_type, source_url,
             source_crop, source_disease, verification_status) as (
  values
    ('soduku', 'early leaf spot', 'fmc-pk-listing', 'manufacturer_listing',
     'https://ag.fmc.com/pk/en/products/fungicides/soduku', 'groundnut', 'Peanut leaf spot', 'unverified'),
    ('soduku', 'late leaf spot', 'fmc-pk-listing', 'manufacturer_listing',
     'https://ag.fmc.com/pk/en/products/fungicides/soduku', 'groundnut', 'Peanut leaf spot', 'unverified'),
    ('nativo', 'early leaf spot', 'bari-groundnut-report', 'extension_reference',
     'https://barichakwal.punjab.gov.pk/system/files/Groundnut%20report_1.pdf', 'groundnut', 'Leaf spot', 'reference_only'),
    ('nativo', 'late leaf spot', 'bari-groundnut-report', 'extension_reference',
     'https://barichakwal.punjab.gov.pk/system/files/Groundnut%20report_1.pdf', 'groundnut', 'Leaf spot', 'reference_only'),
    ('greenopas', 'rust', 'jaffer-pk-listing', 'market_listing',
     'https://www.jaffer.com/jaspl/product/131/greenopas-17-se/', null, 'Rust', 'unverified'),
    ('evito', 'alternaria leaf spot', 'upl-pk-listing', 'manufacturer_listing',
     'https://pk.uplcorp.com/product-details/evito', 'soybean', 'Alternaria', 'reference_only')
)
insert into public.medicine_use_references (
  medicine_id, disease_code, reference_key, source_type, source_url, region_code,
  source_crop, source_disease, verification_status
)
select source.medicine_id, source.disease_code, source.reference_key, source.source_type,
       source.source_url, 'PK', source.source_crop, source.source_disease, source.verification_status
from sources as source
join public.medicines as medicine on medicine.id = source.medicine_id and medicine.source_url = source.source_url
join public.diseases as disease on disease.code = source.disease_code
where source.disease_code = any (medicine.disease_codes)
on conflict (medicine_id, disease_code, reference_key) do nothing;

-- Keep one record per exact product/formulation, including products shared by diseases.
with products(id, brand_name, manufacturer, active_ingredient, disease_codes, source_url, formulation_details) as (
  values
    ('submarino-chlorothalonil-720', 'Submarino Chlorothalonil 720', 'Submarino Pty Ltd', 'Chlorothalonil',
     array['early leaf spot', 'late leaf spot', 'rust'],
     'https://elabels.apvma.gov.au/92692ELBL.pdf#page=7', 'Chlorothalonil 720 g/L'),
    ('kencozeb-endure', 'Kencozeb Endure', 'Kenso Agcare', 'Mancozeb',
     array['early leaf spot', 'rust'],
     'https://elabels.apvma.gov.au/94441ELBL.pdf#page=7', 'Mancozeb 750 g/kg'),
    ('tebby-430', 'Tebby 430', 'Crop Culture Pty Ltd', 'Tebuconazole',
     array['early leaf spot', 'late leaf spot', 'rust'],
     'https://elabels.apvma.gov.au/82030ELBL.pdf#page=8', 'Tebuconazole 430 g/L'),
    ('imtrade-cracker-250-ec', 'Imtrade Cracker 250 EC', 'Imtrade Australia', 'Propiconazole',
     array['early leaf spot', 'late leaf spot'],
     'https://elabels.apvma.gov.au/63820ELBL.pdf#page=9', 'Propiconazole 250 g/L'),
    ('indofil-m-45-75-wp', 'Indofil M-45', 'Indofil Industries', 'Mancozeb',
     array['alternaria leaf spot'],
     'https://www.mdpi.com/2673-7655/5/5/60', 'Mancozeb 75 WP'),
    ('tilt-25-ec', 'Tilt', 'Syngenta India', 'Propiconazole',
     array['alternaria leaf spot'],
     'https://www.mdpi.com/2673-7655/5/5/60', 'Propiconazole 25 EC'),
    ('caviet-25-wg', 'Caviet', 'Excel Crop Care', 'Tebuconazole',
     array['alternaria leaf spot'],
     'https://www.mdpi.com/2673-7655/5/5/60', 'Tebuconazole 25 WG'),
    ('score-25-ec', 'Score', 'Syngenta India', 'Difenoconazole',
     array['alternaria leaf spot'],
     'https://www.mdpi.com/2673-7655/5/5/60', 'Difenoconazole 25 EC')
)
insert into public.medicines (
  id, brand_name, manufacturer, active_ingredient, disease_codes, crop_claim_status,
  precautions_en, precautions_ur, source_url, formulation_details
)
select id, brand_name, manufacturer, active_ingredient, disease_codes, 'groundnut_label_unverified',
       'Check the product directions for your field.', 'اپنے کھیت کے لیے دوا کی ہدایات دیکھیں۔',
       source_url, formulation_details
from products
on conflict (id) do nothing;

-- Table 1 gives the product quantities. Section 2.3 gives the trial spray volume.
with trials(medicine_id, quantity, unit) as (
  values ('indofil-m-45-75-wp', 1.5, 'kg'), ('tilt-25-ec', 500, 'mL'),
         ('caviet-25-wg', 500, 'g'), ('score-25-ec', 500, 'mL')
)
insert into public.medicine_use_references (
  medicine_id, disease_code, reference_key, source_type, source_url, source_locator,
  region_code, source_subregion, source_crop, source_disease, verification_status,
  medicine_quantity, medicine_quantity_kind, medicine_unit, medicine_basis,
  water_quantity, water_quantity_kind, water_unit, water_basis, conditions_en
)
select medicine_id, 'alternaria leaf spot', 'gujarat-field-trial', 'research',
       'https://www.mdpi.com/2673-7655/5/5/60', 'Sections 2.2–2.3 and Table 1',
       'IN', 'North Gujarat', 'Groundnut', 'Alternaria leaf blight', 'reference_only',
       quantity, 'fixed', unit, 'ha', 500, 'fixed', 'L', 'ha',
       'The researchers sprayed groundnut leaves in field plots. They started when symptoms appeared and repeated twice, 15 days apart.'
from trials
on conflict (medicine_id, disease_code, reference_key) do nothing;

-- Shared overseas labels. Preserve the crop/disease wording and region of each example.
with labels(medicine_id, source_url, source_page, registration, subregion, source_disease, disease_codes,
            quantity, upper_quantity, unit, conditions, precautions) as (
  values
    ('submarino-chlorothalonil-720', 'https://elabels.apvma.gov.au/92692ELBL.pdf#page=7', 'PDF page 7', 'APVMA 92692',
     'Queensland, New South Wales, Western Australia and Northern Territory', 'Early leaf spot; late leaf spot',
     array['early leaf spot', 'late leaf spot'], 1.1, 1.8, 'L',
     'The label uses the higher amount when conditions favour leaf spot. Timing varies by region.',
     'The label bars grazing on treated plants and feeding treated vines to livestock. It also bars mixing with spray oils or wetting agents.'),
    ('submarino-chlorothalonil-720', 'https://elabels.apvma.gov.au/92692ELBL.pdf#page=7', 'PDF page 7', 'APVMA 92692',
     'Queensland, New South Wales, Western Australia and Northern Territory', 'Peanut rust',
     array['rust'], 1.8, null, 'L',
     'When rust appears, the label gives the top of its 1.1–1.8 L/ha range. Timing varies by region.',
     'The label bars grazing on treated plants and feeding treated vines to livestock. It also bars mixing with spray oils or wetting agents.'),
    ('kencozeb-endure', 'https://elabels.apvma.gov.au/94441ELBL.pdf#page=7', 'PDF page 7', 'APVMA 94441',
     null, 'Cercospora leaf spot; peanut rust', array['early leaf spot', 'rust'], 1.7, 2.2, 'kg',
     'The label gives 10–14 days between sprays after symptoms appear, or 7–10 days if rust is expected. In weather that favours disease, it gives the higher amount and shorter interval.',
     'The label requires a 14-day wait before harvest, grazing or cutting for animal feed.'),
    ('imtrade-cracker-250-ec', 'https://elabels.apvma.gov.au/63820ELBL.pdf#page=9', 'PDF page 9', 'APVMA 63820',
     'Southern Queensland, New South Wales and Western Australia', 'Early leaf spot; late leaf spot',
     array['early leaf spot', 'late leaf spot'], 400, 600, 'mL',
     'The label gives 14-day intervals in weather that favours disease and uses the higher end of the range in wet weather.',
     'The label gives a 14-day wait before harvest, at most five sprays per season, and a switch to a non-DMI fungicide after three sprays in a row with this product alone.')
)
insert into public.medicine_use_references (
  medicine_id, disease_code, reference_key, source_type, source_url, source_locator,
  registration_reference, region_code, source_subregion, source_crop, source_disease,
  verification_status, medicine_quantity, medicine_quantity_max, medicine_quantity_kind,
  medicine_unit, medicine_basis, conditions_en, precautions_en
)
select label.medicine_id, disease_code, 'apvma-label', 'product_label', label.source_url, label.source_page,
       label.registration, 'AU', label.subregion, 'Peanuts', label.source_disease, 'reference_only',
       label.quantity, label.upper_quantity, case when label.upper_quantity is null then 'fixed' else 'range' end,
       label.unit, 'ha', label.conditions, label.precautions
from labels as label
cross join lateral unnest(label.disease_codes) as target(disease_code)
on conflict (medicine_id, disease_code, reference_key) do nothing;

-- The photographed leaf never chooses one of these field-dependent label rates.
insert into public.medicine_use_references (
  medicine_id, disease_code, reference_key, source_type, source_url, source_locator,
  registration_reference, region_code, source_subregion, source_crop, source_disease,
  verification_status, medicine_quantity_options_en, water_quantity, water_quantity_kind,
  water_unit, water_basis, additional_ingredient_en, conditions_en, precautions_en
)
select 'tebby-430', disease_code, 'apvma-south-qld-nsw', 'product_label',
       'https://elabels.apvma.gov.au/82030ELBL.pdf#page=8', 'PDF page 8, South Queensland and New South Wales peanuts',
       'APVMA 82030', 'AU', 'Southern Queensland and New South Wales', 'Peanuts',
       'Early leaf spot; late leaf spot; rust; net blotch', 'reference_only',
       '175 mL/ha for low field disease without wet weather. 290 mL/ha when exactly one applies: high field disease or wet weather. 440 mL/ha when both apply.',
       100, 'minimum', 'L', 'ha', 'Agridex 1 L/ha in this ground-spray example.',
       'These water and additive amounts are for ground spraying in the cited region. The rates depend on field conditions.',
       'The label requires 21 days before harvesting or grazing. It gives a 14-day repeat interval if conditions still favour disease.'
from unnest(array['early leaf spot', 'late leaf spot', 'rust']) as target(disease_code)
on conflict (medicine_id, disease_code, reference_key) do nothing;

-- The main card reads this short copy. Product Details reads the original
-- applicability, precautions and source fields above.
with display(medicine_ids, reference_key, conditions) as (
  values
    (array['indofil-m-45-75-wp', 'tilt-25-ec', 'caviet-25-wg', 'score-25-ec'], 'gujarat-field-trial',
     'The trial used a leaf spray in field plots.'),
    (array['submarino-chlorothalonil-720'], 'apvma-label',
     'The label gives the higher end of the range when conditions favour leaf spot.'),
    (array['kencozeb-endure'], 'apvma-label',
     'The label gives the higher end of the range when weather favours disease.'),
    (array['imtrade-cracker-250-ec'], 'apvma-label',
     'The label gives the higher end of the range in wet weather.'),
    (array['tebby-430'], 'apvma-south-qld-nsw',
     'Ground spray example. The source lists a 21-day wait before harvest or grazing.')
)
update public.medicine_use_references as reference
set display_conditions_en = case
  when reference.medicine_id = 'submarino-chlorothalonil-720' and reference.disease_code = 'rust'
    then 'The label lists this amount when rust appears.'
  else display.conditions
end
from display
where reference.medicine_id = any (display.medicine_ids)
  and reference.reference_key = display.reference_key
  and reference.verification_status = 'reference_only'
  and reference.display_conditions_en is null;

-- The four English drafts supply the copy. Existing Urdu fields are preserved.
with care(code, cause, symptoms, prevention) as (
  values
    ('alternaria leaf spot', 'Alternaria fungi can cause brown spots and dry patches on groundnut leaves.',
     'Check the tips and edges of leaves for dry patches, curling or brittle leaves. Other problems can look similar.',
     'Check leaf tips and edges in warm, damp weather. Avoid keeping leaves wet when watering. Rotate crops where possible and ask about resistant varieties.'),
    ('early leaf spot', 'A fungus causes Early Leaf Spot. It can affect leaves at any severity.',
     'Look for round brown spots, often with yellow rings, on the lower leaves.',
     'Check lower leaves often, especially after rain or heavy dew. Rotate crops, manage infected crop remains and volunteer groundnut plants, and ask about resistant varieties.'),
    ('late leaf spot', 'A fungus causes Late Leaf Spot. It can affect leaves at any severity.',
     'Look for dark, round spots, especially under the lower leaves. Bad infections can make leaves fall.',
     'Check lower leaves after wet weather. Rotate crops and manage infected crop remains and volunteer groundnut plants. Ask about resistant varieties and keep notes about leaf drop.'),
    ('rust', 'A fungus causes groundnut rust.',
     'Look for small, raised orange-brown spots on the underside of lower leaves.',
     'Check lower leaves often in wet weather. Remove volunteer groundnut plants, manage infected crop remains, rotate crops, and ask about rust-resistant varieties.')
)
update public.diseases as disease
set cause_en = care.cause, symptoms_en = care.symptoms, prevention_en = care.prevention
from care
where disease.code = care.code
  and (disease.cause_en, disease.symptoms_en, disease.prevention_en)
      is distinct from (care.cause, care.symptoms, care.prevention);

-- Map each care plan to a source example from its draft. This link is for display.
with advice(code, level, medicine_id, reference_key, today, follow_up) as (
  values
    ('alternaria leaf spot', 'Low', 'indofil-m-45-75-wp', 'gujarat-field-trial',
     'Check several plants for brown spots or dry leaf tips and edges. Take clear photos of both sides of affected leaves.',
     'Mark affected plants and check again after damp weather. Ask for a field check if spots spread.'),
    ('alternaria leaf spot', 'Mild', 'tilt-25-ec', 'gujarat-field-trial',
     'Walk through the field. Look for spots joining together and drying leaf edges. Note recent rain, watering and any sprays.',
     'Check the same plants again. Ask for help if new patches appear or leaves look badly scorched.'),
    ('alternaria leaf spot', 'Moderate', 'caviet-25-wg', 'gujarat-field-trial',
     'Check several parts of the field. Note new spots, leaf drop, green leaves left and recent wet weather.',
     'Take close-up and wider photos. Check green leaves for new spots and note any leaf loss.'),
    ('alternaria leaf spot', 'Severe', 'score-25-ec', 'gujarat-field-trial',
     'Inspect several patches today. Take close-up and wider photos. Check how many green leaves remain and when harvest is due.',
     'Watch for new spots on green leaves. Ask a crop adviser whether the remaining leaves can still be protected.'),
    ('early leaf spot', 'Low', 'submarino-chlorothalonil-720', 'apvma-label',
     'Check both sides of lower leaves on several plants. Look for brown spots with yellow rings and mark affected areas.',
     'Check marked plants after rain or heavy dew. Ask for a field check if spots spread.'),
    ('early leaf spot', 'Mild', 'kencozeb-endure', 'apvma-label',
     'Check several parts of the field. Note new spots, falling leaves, recent wet weather and any earlier sprays.',
     'Check the same areas again. Ask for help if spots spread or more leaves fall.'),
    ('early leaf spot', 'Moderate', 'tebby-430', 'apvma-south-qld-nsw',
     'Arrange a field check today. Look at upper and lower leaves. Note leaf drop, green leaves left, the last spray and planned harvest.',
     'Check green leaves for new spots. Share the last spray date and product name with your crop adviser.'),
    ('early leaf spot', 'Severe', 'imtrade-cracker-250-ec', 'apvma-label',
     'Check urgently for leaf drop across the field. Take close-up and wider photos. Check how many green leaves remain and when harvest is due.',
     'Ask a crop adviser whether the remaining green leaves can still be protected and share your harvest date.'),
    ('late leaf spot', 'Low', 'submarino-chlorothalonil-720', 'apvma-label',
     'Look under the lower leaves of several plants for dark, round spots. Mark where you find them.',
     'Check marked plants after rain or heavy dew. Ask for help if new spots appear elsewhere.'),
    ('late leaf spot', 'Mild', 'imtrade-cracker-250-ec', 'apvma-label',
     'Walk through different parts of the field. Note dark spots, falling leaves, recent rain and any earlier sprays.',
     'Check the same areas again and note any new spots or leaf drop.'),
    ('late leaf spot', 'Moderate', 'tebby-430', 'apvma-south-qld-nsw',
     'Arrange a field check today. Look for leaf drop in several patches and note green leaves left, recent wet weather, the last spray and planned harvest.',
     'Watch green leaves for new spots. Share the last spray details with your crop adviser.'),
    ('late leaf spot', 'Severe', 'tebby-430', 'apvma-south-qld-nsw',
     'Check urgently for widespread leaf drop. Take close-up and wider photos. Note green leaves left and the planned harvest date.',
     'Ask a crop adviser whether protecting the remaining green leaves would still help.'),
    ('rust', 'Low', 'submarino-chlorothalonil-720', 'apvma-label',
     'Turn over lower leaves on several plants. Look for small raised orange-brown spots. Take a clear photo underneath if unsure.',
     'Mark affected plants and check again after rain or heavy dew. Ask for help if new spots appear on many plants.'),
    ('rust', 'Mild', 'kencozeb-endure', 'apvma-label',
     'Inspect several parts of the field. Note affected patches, new spots and the last spray date.',
     'Check the same areas again and record where new spots appear. Keep the last spray details.'),
    ('rust', 'Moderate', 'tebby-430', 'apvma-south-qld-nsw',
     'Check whether rust is in one patch or several. Note green leaves left, wet weather, the last spray date and planned harvest.',
     'Check green leaves for new rust spots. Share new affected areas and the last spray date with your crop adviser.'),
    ('rust', 'Severe', 'tebby-430', 'apvma-south-qld-nsw',
     'Take close-up photos under affected leaves and wider photos of the field. Check how many green leaves remain and when harvest is due.',
     'Watch green leaves for fresh spots. Ask a crop adviser whether further treatment would help at this crop stage.')
)
update public.severity_recommendations as rule
set action_en = advice.today, follow_up_en = advice.follow_up,
    example_medicine_id = advice.medicine_id, example_reference_key = advice.reference_key,
    rule_version = '2026-12-01'
from advice
where rule.disease_code = advice.code and rule.severity_level = advice.level
  and rule.rule_version = '2026-11-24.2';

commit;
