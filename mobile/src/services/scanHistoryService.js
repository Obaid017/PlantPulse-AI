import { supabase } from './supabaseClient';

function queryScanHistory(userId, columns) {
  return supabase
    .from('scan_history')
    .select(columns)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
}

// Read ONLY saved reports belonging to the signed-in farmer.
// This table is created by the SQL migration included in the update.
export async function getScanHistory(userId, limit = 50) {
  if (!supabase || !userId) return [];

  const { data, error } = await queryScanHistory(
    userId,
    'id, disease_name, status, confidence, severity_percent, severity_level, created_at',
  )
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getHistoryPage(userId, { offset, limit, severity }) {
  if (!supabase || !userId) return [];

  // Include image paths when available, including on deployments with the older scan schema.
  let query = queryScanHistory(userId, '*').order('id', { ascending: false });
  if (severity) query = query.eq('status', 'diseased').ilike('severity_level', severity);

  const { data, error } = await query.range(offset, offset + limit - 1);
  if (error) throw error;
  return data || [];
}

export async function getSavedScanCount(userId) {
  if (!supabase || !userId) return null;

  const { count, error } = await supabase
    .from('scan_history')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);

  if (error) throw error;
  return count;
}

// Convert a saved scan to the shape already understood by ResultScreen.
export function reportNavigationParams(scan) {
  return {
    result: {
      status: scan.status,
      report: {
        disease_name: scan.disease_name,
        confidence: Number(scan.confidence),
        severity_percent: scan.severity_percent,
        severity_level: scan.severity_level,
      },
    },
    imageUri: null, // Images will be linked when scan storage is implemented.
  };
}
