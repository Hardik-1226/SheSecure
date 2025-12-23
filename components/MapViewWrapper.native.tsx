// Native-only MapView component
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import type { Hotspot } from '@/services/apiService';
import { Colors } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

type MapViewWrapperProps = {
  hotspots: Hotspot[];
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  getRiskColor: (riskLevel: string) => string;
  getRiskOpacity: (riskLevel: string) => number;
  colors: ReturnType<typeof Colors[keyof typeof Colors]>;
};

export function MapViewWrapper({
  hotspots,
  initialRegion,
  getRiskColor,
  getRiskOpacity,
  colors,
}: MapViewWrapperProps) {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={styles.map}
      initialRegion={initialRegion}
      showsUserLocation
      showsMyLocationButton>
      {hotspots.map((hotspot) => (
        <React.Fragment key={hotspot.id}>
          <Circle
            center={{
              latitude: hotspot.latitude,
              longitude: hotspot.longitude,
            }}
            radius={500}
            fillColor={getRiskColor(hotspot.riskLevel)}
            strokeColor={getRiskColor(hotspot.riskLevel)}
            strokeWidth={2}
            opacity={getRiskOpacity(hotspot.riskLevel)}
          />
          <Marker
            coordinate={{
              latitude: hotspot.latitude,
              longitude: hotspot.longitude,
            }}
            pinColor={
              hotspot.riskLevel === 'high'
                ? '#FF6B6B'
                : hotspot.riskLevel === 'medium'
                ? '#FFA500'
                : '#4ECDC4'
            }>
            <View style={styles.markerContainer}>
              <View
                style={[
                  styles.markerBadge,
                  { backgroundColor: getRiskColor(hotspot.riskLevel) },
                ]}>
                <Text style={styles.markerText}>
                  {hotspot.incidentCount}
                </Text>
              </View>
            </View>
          </Marker>
        </React.Fragment>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    width: width,
    height: height,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  markerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

