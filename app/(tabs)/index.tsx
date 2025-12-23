// Home/Dashboard Screen
import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAppContext } from '@/context/AppContext';
import { useDevice } from '@/hooks/useDevice';
import { useLocation } from '@/hooks/useLocation';
import * as authService from '@/services/authService';
import * as apiService from '@/services/apiService';
import { playAlertBeep } from '@/utils/playAlertSound';

export default function HomeScreen() {
  const { alerts } = useAppContext();
  const { isConnected } = useDevice();
  const { currentLocation, hasPermission } = useLocation();
  const [userName, setUserName] = useState('User');
  const [lastAlertCount, setLastAlertCount] = useState(0);
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadUserProfile();
  }, []);

  // Monitor alerts and play beep when new alert arrives
  useEffect(() => {
    if (alerts.length > lastAlertCount && lastAlertCount > 0) {
      const newAlert = alerts[0];
      playAlertBeep();
      
      // Show notification
      Alert.alert(
        '⚠️ New Alert',
        `${formatAlertType(newAlert.type)} - ${newAlert.level?.toUpperCase()} risk`,
        [{ text: 'View', onPress: () => router.push('/(tabs)/device') }, { text: 'Dismiss' }]
      );
    }
    setLastAlertCount(alerts.length);
  }, [alerts.length]);

  const loadUserProfile = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setUserName(profile.name);
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const formatAlertType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const handleLogout = async () => {
    await authService.logout();
    router.replace('/login');
  };

  const recentAlerts = alerts.slice(0, 3);
  const highRiskAlerts = alerts.filter((a) => a.level === 'high').length;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.greeting}>
              Welcome back, {userName}!
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Your safety is our priority
            </ThemedText>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <IconSymbol name="rectangle.portrait.and.arrow.right" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickActionCard, { backgroundColor: colors.sos }]}
            onPress={() => router.push('/(tabs)/sos')}>
            <IconSymbol name="exclamationmark.triangle.fill" size={32} color="#FFFFFF" />
            <ThemedText style={styles.quickActionText}>SOS</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.quickActionCard,
              {
                backgroundColor: isConnected
                  ? colors.deviceConnected
                  : colors.deviceDisconnected,
              },
            ]}
            onPress={() => router.push('/(tabs)/device')}>
            <IconSymbol
              name="antenna.radiowaves.left.and.right"
              size={32}
              color="#FFFFFF"
            />
            <ThemedText style={styles.quickActionText}>Device</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionCard, { backgroundColor: colors.secondary }]}
            onPress={() => router.push('/(tabs)/hotspots')}>
            <IconSymbol name="map.fill" size={32} color="#FFFFFF" />
            <ThemedText style={styles.quickActionText}>Hotspots</ThemedText>
          </TouchableOpacity>
        </View>

        <Card style={styles.statusCard}>
          <ThemedText type="subtitle" style={styles.cardTitle}>
            Status Overview
          </ThemedText>
          <View style={styles.statusRow}>
            <View style={styles.statusItem}>
              <IconSymbol
                name={
                  isConnected
                    ? 'checkmark.circle.fill'
                    : 'xmark.circle.fill'
                }
                size={24}
                color={isConnected ? colors.success : colors.error}
              />
              <ThemedText style={styles.statusLabel}>Device</ThemedText>
              <ThemedText style={styles.statusValue}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </ThemedText>
            </View>
            <View style={styles.statusItem}>
              <IconSymbol
                name={hasPermission ? 'location.fill' : 'location.slash.fill'}
                size={24}
                color={hasPermission ? colors.success : colors.error}
              />
              <ThemedText style={styles.statusLabel}>Location</ThemedText>
              <ThemedText style={styles.statusValue}>
                {hasPermission ? 'Enabled' : 'Disabled'}
              </ThemedText>
            </View>
            <View style={styles.statusItem}>
              <IconSymbol name="bell.fill" size={24} color={colors.primary} />
              <ThemedText style={styles.statusLabel}>Alerts</ThemedText>
              <ThemedText style={styles.statusValue}>{alerts.length}</ThemedText>
            </View>
          </View>
        </Card>

        {highRiskAlerts > 0 && (
          <Card style={[styles.alertCard, { backgroundColor: colors.error + '20' }]}>
            <View style={styles.alertHeader}>
              <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
              <ThemedText style={[styles.alertTitle, { color: colors.error }]}>
                {highRiskAlerts} High Risk Alert{highRiskAlerts > 1 ? 's' : ''}
              </ThemedText>
            </View>
            <ThemedText style={styles.alertText}>
              Please review recent alerts from your device.
            </ThemedText>
          </Card>
        )}

        {recentAlerts.length > 0 && (
          <Card style={styles.alertsCard}>
            <View style={styles.alertsHeader}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Recent Alerts
              </ThemedText>
              {alerts.length > 0 && (
                <View style={styles.alertBadge}>
                  <ThemedText style={styles.alertBadgeText}>{alerts.length}</ThemedText>
                </View>
              )}
            </View>
            {recentAlerts.map((alert) => (
              <TouchableOpacity 
                key={alert.id} 
                style={styles.alertItem}
                onPress={() => router.push('/(tabs)/device')}>
                <View
                  style={[
                    styles.alertDot,
                    {
                      backgroundColor:
                        alert.level === 'high'
                          ? colors.error
                          : alert.level === 'medium'
                          ? colors.warning
                          : colors.success,
                    },
                  ]}
                />
                <View style={styles.alertContent}>
                  <ThemedText style={styles.alertType}>
                    {formatAlertType(alert.type)}
                  </ThemedText>
                  <ThemedText style={styles.alertTime}>
                    {formatTime(alert.timestamp)}
                  </ThemedText>
                </View>
                <View style={[styles.alertLevelBadge, {
                  backgroundColor: alert.level === 'high' ? colors.error : 
                                   alert.level === 'medium' ? colors.warning : colors.success
                }]}>
                  <ThemedText style={styles.alertLevelText}>
                    {alert.level?.toUpperCase()}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/device')}
              style={styles.viewAllButton}>
              <ThemedText style={[styles.viewAllText, { color: colors.primary }]}>
                View All Alerts
              </ThemedText>
            </TouchableOpacity>
          </Card>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  logoutButton: {
    padding: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  statusCard: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    marginTop: 8,
    opacity: 0.7,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  alertCard: {
    marginBottom: 16,
    padding: 16,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  alertText: {
    fontSize: 14,
    opacity: 0.8,
  },
  alertsCard: {
    marginBottom: 16,
  },
  alertsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  alertBadge: {
    backgroundColor: '#FF4D4D',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  alertDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertType: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    opacity: 0.6,
  },
  alertLevelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  alertLevelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  viewAllButton: {
    marginTop: 8,
    paddingVertical: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
