# Groundnut Guard treatment and prevention

## How the screen works

1. **What to do** opens from a valid new leaf check or a saved report in History.
2. For a diseased leaf, the app uses the disease and severity to look up today's actions, disease information, prevention and follow-up.
3. **Medicine & Spray Details** shows source examples, including quantity, water and any additional ingredient when documented. Each conditional amount stays with its source conditions.
4. **Product Details** expands the essential restrictions and opens the original source.
5. Healthy results show care only. The app skips disease-specific recommendations for uncertain results, including diseased predictions with 0% affected area.

## Severity

There are four supported diseases: Alternaria Leaf Spot, Early Leaf Spot, Late Leaf Spot and Rust. Each has a Low, Mild, Moderate and Severe recommendation. The backend reports its estimated affected area on the photographed leaf.

| Level | Estimated affected area |
| --- | --- |
| Low | Above 0% through 25% |
| Mild | Above 25% through 50% |
| Moderate | Above 50% through 75% |
| Severe | Above 75% through 100% |

The percentage applies to one photographed leaf. The example quantities come from their sources and have no verified local use. Ask a local crop adviser for current product directions.

## Where the data lives

| Source | Purpose |
| --- | --- |
| [Recommendation drafts](recommendations/) | Research and label notes for all four diseases |
| [Supabase migrations](../database/README.md) | Bilingual catalog schema, 16 English care plans, medicine metadata and source records |
| [Recommendation service](../mobile/src/services/recommendationService.js) | Reads `diseases`, `severity_recommendations` and the linked `medicine_use_references` row with its `medicines` record |
| [Bundled care](../mobile/src/data/diseaseCare.js) and [severity rules](../mobile/src/data/severityRules.js) | English care text when the catalog is unavailable |
| [Treatment screen](../mobile/src/screens/TreatmentScreen.js) | Shows the catalog and bundled care in the existing report flow |

The Treatment interface is in English. The project retains its existing English and Urdu support in the password-reset screen.

## Validation checklist

- Open accepted new and saved results for the 16 disease and severity combinations.
- Confirm the rate conditions, water and additional ingredients match the source fields.
- Expand **Product Details** and verify the original link opens.
- Verify healthy reports show care and uncertain reports omit the treatment action.
- Check that care remains available when Supabase is unreachable.

See the [project README](../README.md) for local setup and the [database guide](../database/README.md) for schema and Storage configuration.
