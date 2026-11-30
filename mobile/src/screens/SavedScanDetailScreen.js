import React, { useEffect, useState } from 'react';
import { getSavedScanDetail } from '../services/scanSaveService';
import DiagnosisResultScreen from './DiagnosisResultScreen';

export default function SavedScanDetailScreen({ route, navigation }) {
  const scanId = route.params?.scanId;
  const [loaded, setLoaded] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    getSavedScanDetail(scanId).then((report) => {
      if (active) setLoaded({ scanId, retry, report });
    }).catch(() => {
      if (active) setLoaded({ scanId, retry, report: null });
    });
    return () => { active = false; };
  }, [scanId, retry]);

  const current = loaded?.scanId === scanId && loaded?.retry === retry ? loaded : null;

  return (
    <DiagnosisResultScreen
      report={current?.report}
      savedId={current?.report?.id}
      fromHistory
      loading={!current}
      onRetry={() => setRetry((attempt) => attempt + 1)}
      onBack={() => navigation.goBack()}
      onCheckAnother={() => navigation.popTo('MainTabs', { screen: 'Scan', params: { resetScan: true } })}
      onViewTreatment={(params) => navigation.navigate('Treatment', params)}
    />
  );
}
