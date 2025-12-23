// Hotspots Map Screen
import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  ScrollView,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useLocation } from '@/hooks/useLocation';
import * as apiService from '@/services/apiService';
import type { Hotspot } from '@/services/apiService';
import { MapViewWrapper } from '@/components/MapViewWrapper';

export default function HotspotsScreen() {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentLocation } = useLocation();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadHotspots();
  }, []);

  const loadHotspots = async () => {
    try {
      const data = await apiService.getHotspots();
      setHotspots(data);
    } catch (error) {
      console.error('Failed to load hotspots:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return colors.hotspotHigh;
      case 'medium':
        return colors.hotspotMedium;
      case 'low':
        return colors.hotspotLow;
      default:
        return colors.hotspotLow;
    }
  };

  const getRiskOpacity = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return 0.4;
      case 'medium':
        return 0.3;
      case 'low':
        return 0.2;
      default:
        return 0.2;
    }
  };

  const initialRegion = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }
    : {
        latitude: 28.6139, // Default to Delhi
        longitude: 77.2090,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };

  // Web fallback - show list view instead of map
  if (Platform.OS === 'web') {
    return (
      <ThemedView style={styles.container}>
        <ScrollView contentContainerStyle={styles.webContent}>
          <ThemedText type="title" style={styles.webTitle}>
            Safety Hotspots
          </ThemedText>
          <ThemedText style={styles.webSubtitle}>
            Map view is available on mobile devices
          </ThemedText>

          {hotspots.map((hotspot) => (
            <Card key={hotspot.id} style={styles.hotspotCard}>
              <View style={styles.hotspotHeader}>
                <View
                  style={[
                    styles.riskIndicator,
                    { backgroundColor: getRiskColor(hotspot.riskLevel) },
                  ]}
                />
                <View style={styles.hotspotInfo}>
                  <ThemedText style={styles.hotspotTitle}>
                    Hotspot #{hotspot.id}
                  </ThemedText>
                  <ThemedText style={styles.hotspotCoords}>
                    {hotspot.latitude.toFixed(4)}, {hotspot.longitude.toFixed(4)}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.riskBadge,
                    { backgroundColor: getRiskColor(hotspot.riskLevel) },
                  ]}>
                  <ThemedText style={styles.riskBadgeText}>
                    {hotspot.riskLevel.toUpperCase()}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.hotspotDetails}>
                <View style={styles.detailItem}>
                  <ThemedText style={styles.detailLabel}>Incidents:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {hotspot.incidentCount}
                  </ThemedText>
                </View>
                <View style={styles.detailItem}>
                  <ThemedText style={styles.detailLabel}>Last Reported:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {new Date(hotspot.lastReported).toLocaleDateString()}
                  </ThemedText>
                </View>
              </View>
            </Card>
          ))}

          <Card style={styles.legendCard}>
            <ThemedText style={styles.legendTitle}>Risk Levels</ThemedText>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.hotspotHigh },
                ]}
              />
              <ThemedText style={styles.legendText}>High Risk</ThemedText>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.hotspotMedium },
                ]}
              />
              <ThemedText style={styles.legendText}>Medium Risk</ThemedText>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.hotspotLow },
                ]}
              />
              <ThemedText style={styles.legendText}>Low Risk</ThemedText>
            </View>
          </Card>
        </ScrollView>
      </ThemedView>
    );
  }

  // Native platforms - show map
  return (
    <ThemedView style={styles.container}>
      <MapViewWrapper
        hotspots={hotspots}
        initialRegion={initialRegion}
        getRiskColor={getRiskColor}
        getRiskOpacity={getRiskOpacity}
        colors={colors}
      />

      <Card style={styles.legendCard}>
        <ThemedText style={styles.legendTitle}>Risk Levels</ThemedText>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendColor,
              { backgroundColor: colors.hotspotHigh },
            ]}
          />
          <ThemedText style={styles.legendText}>High Risk</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendColor,
              { backgroundColor: colors.hotspotMedium },
            ]}
          />
          <ThemedText style={styles.legendText}>Medium Risk</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendColor,
              { backgroundColor: colors.hotspotLow },
            ]}
          />
          <ThemedText style={styles.legendText}>Low Risk</ThemedText>
        </View>
      </Card>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webContent: {
    padding: 20,
  },
  webTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  webSubtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 24,
  },
  hotspotCard: {
    marginBottom: 16,
  },
  hotspotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  riskIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  hotspotInfo: {
    flex: 1,
  },
  hotspotTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  hotspotCoords: {
    fontSize: 12,
    opacity: 0.6,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  riskBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  hotspotDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginRight: 8,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  legendCard: {
    position: Platform.OS === 'web' ? 'relative' : 'absolute',
    bottom: Platform.OS === 'web' ? 0 : 20,
    left: Platform.OS === 'web' ? 0 : 20,
    right: Platform.OS === 'web' ? 0 : 20,
    marginTop: Platform.OS === 'web' ? 16 : 0,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  legendText: {
    fontSize: 14,
  },
});
