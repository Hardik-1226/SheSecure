// Web fallback - empty component (map not supported on web)
import React from 'react';

type MapViewWrapperProps = {
  hotspots: any[];
  initialRegion: any;
  getRiskColor: (riskLevel: string) => string;
  getRiskOpacity: (riskLevel: string) => number;
  colors: any;
};

export function MapViewWrapper(_props: MapViewWrapperProps) {
  // Return null on web - the parent component will handle the web UI
  return null;
}

