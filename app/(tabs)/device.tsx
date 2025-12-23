// Device Connection Screen
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useDevice } from '@/hooks/useDevice';
import { useVoiceDetection } from '@/hooks/useVoiceDetection';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAppContext } from '@/context/AppContext';
import * as apiService from '@/services/apiService';

export default function DeviceScreen() {
  const { isConnected, isConnecting, alerts, connect, disconnect } = useDevice();
  const { isListening, hasPermission, helpCount } = useVoiceDetection();
  const { triggerSOS } = useAppContext();
  const [apiStatus, setApiStatus] = useState<string>('');
  const [detectionStatus, setDetectionStatus] = useState<string>('');
  const [configInfo, setConfigInfo] = useState<string>('');
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const checkApiHealth = async () => {
    try {
      setApiStatus('Checking...');
      setDetectionStatus('');
      setConfigInfo('');
      
      // Check health
      const health = await apiService.healthCheck();
      const statusMessage = health.message || health.status || 'Connected';
      const serviceInfo = health.service ? ` - ${health.service}` : '';
      setApiStatus(`✅ ${statusMessage}${serviceInfo}`);
      
      // Get detection status
      try {
        const detection = await apiService.getDetectionStatus();
        const detectionMsg = detection.status || (detection.is_active ? 'Active' : 'Inactive');
        setDetectionStatus(`Detection: ${detectionMsg}`);
      } catch (error) {
        setDetectionStatus('Detection: Not available');
      }
      
      // Get config
      try {
        const config = await apiService.getConfig();
        const configMsg = config.enabled !== undefined 
          ? `Config: ${config.enabled ? 'Enabled' : 'Disabled'}`
          : 'Config: Loaded';
        setConfigInfo(configMsg);
      } catch (error) {
        setConfigInfo('Config: Not available');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error';
      setApiStatus(`❌ ${errorMessage}`);
      setDetectionStatus('');
      setConfigInfo('');
      console.error('Health check error:', error);
    }
  };

  const getStatusColor = () => {
    return isConnected ? colors.deviceConnected : colors.deviceDisconnected;
  };

  const getStatusText = () => {
    if (isConnecting) return 'Connecting...';
    return isConnected ? 'Connected' : 'Disconnected';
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

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Device Connection
        </ThemedText>

        <Card style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: getStatusColor() },
              ]}
            />
            <ThemedText type="subtitle" style={styles.statusText}>
              {getStatusText()}
            </ThemedText>
          </View>

          {isConnecting ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              style={styles.loader}
            />
          ) : (
            <Button
              title={isConnected ? 'Disconnect Device' : 'Connect Device'}
              onPress={isConnected ? disconnect : connect}
              variant={isConnected ? 'outline' : 'primary'}
              style={styles.connectButton}
            />
          )}

          <ThemedText style={styles.deviceInfo}>
            {isConnected
              ? 'Your pendant device is connected and monitoring for alerts.'
              : 'Connect your SheSecure pendant device to start monitoring.'}
          </ThemedText>

          <View style={styles.apiStatusContainer}>
            <Button
              title="Check API Health"
              onPress={checkApiHealth}
              variant="outline"
              style={styles.healthButton}
            />
            {apiStatus ? (
              <ThemedText style={styles.apiStatus}>{apiStatus}</ThemedText>
            ) : null}
            {detectionStatus ? (
              <ThemedText style={styles.apiStatus}>{detectionStatus}</ThemedText>
            ) : null}
            {configInfo ? (
              <ThemedText style={styles.apiStatus}>{configInfo}</ThemedText>
            ) : null}
          </View>
        </Card>

        {isConnected && alerts.length > 0 && (
          <View style={styles.alertsSection}>
            <ThemedText type="subtitle" style={styles.alertsTitle}>
              Recent Alerts
            </ThemedText>
            {alerts.slice(0, 5).map((alert) => (
              <Card key={alert.id} style={styles.alertCard}>
                <View style={styles.alertHeader}>
                  <View
                    style={[
                      styles.alertLevelIndicator,
                      {
                        backgroundColor:
                          alert.level === 'high'
                            ? colors.hotspotHigh
                            : alert.level === 'medium'
                            ? colors.hotspotMedium
                            : colors.hotspotLow,
                      },
                    ]}
                  />
                  <View style={styles.alertInfo}>
                    <ThemedText style={styles.alertType}>
                      {formatAlertType(alert.type)}
                    </ThemedText>
                    <ThemedText style={styles.alertTime}>
                      {formatTime(alert.timestamp)}
                    </ThemedText>
                  </View>
                  <ThemedText
                    style={[
                      styles.alertLevel,
                      {
                        color:
                          alert.level === 'high'
                            ? colors.error
                            : alert.level === 'medium'
                            ? colors.warning
                            : colors.success,
                      },
                    ]}>
                    {alert.level?.toUpperCase()}
                  </ThemedText>
                </View>
              </Card>
            ))}
          </View>
        )}

        <Card style={styles.infoCard}>
          <ThemedText style={styles.infoTitle}>Voice Detection</ThemedText>
          <View style={styles.voiceStatusRow}>
            <View style={styles.voiceStatusItem}>
              <IconSymbol
                name={isListening ? 'mic.fill' : 'mic.slash.fill'}
                size={24}
                color={isListening ? colors.success : colors.error}
              />
              <View style={styles.voiceStatusInfo}>
                <ThemedText style={styles.voiceStatusLabel}>Status</ThemedText>
                <ThemedText style={styles.voiceStatusValue}>
                  {isListening ? 'Listening' : 'Not Listening'}
                </ThemedText>
              </View>
            </View>
            {hasPermission ? (
              <View style={styles.helpCountBadge}>
                <ThemedText style={styles.helpCountText}>
                  Help: {helpCount}/3
                </ThemedText>
              </View>
            ) : (
              <ThemedText style={styles.permissionWarning}>
                Microphone permission required
              </ThemedText>
            )}
          </View>
          {isListening && helpCount > 0 && (
            <ThemedText style={styles.helpHint}>
              Say "help" {3 - helpCount} more time{3 - helpCount !== 1 ? 's' : ''} to trigger emergency alert
            </ThemedText>
          )}
        </Card>

        <Card style={styles.infoCard}>
          <ThemedText style={styles.infoTitle}>Device Features</ThemedText>
          <View style={styles.featureItem}>
            <IconSymbol name="eye.fill" size={20} color={colors.primary} />
            <ThemedText style={styles.featureText}>
              Suspicious gaze detection
            </ThemedText>
          </View>
          <View style={styles.featureItem}>
            <IconSymbol name="mic.fill" size={20} color={colors.primary} />
            <ThemedText style={styles.featureText}>
              Distress keyword recognition (Help/Bachao)
            </ThemedText>
          </View>
          <View style={styles.featureItem}>
            <IconSymbol name="figure.walk" size={20} color={colors.primary} />
            <ThemedText style={styles.featureText}>
              Abnormal movement detection
            </ThemedText>
          </View>
        </Card>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  statusCard: {
    marginBottom: 24,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusText: {
    fontSize: 20,
    fontWeight: '600',
  },
  loader: {
    marginVertical: 16,
  },
  connectButton: {
    marginBottom: 16,
  },
  deviceInfo: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  alertsSection: {
    marginBottom: 24,
  },
  alertsTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  alertCard: {
    marginBottom: 12,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertLevelIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertType: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    opacity: 0.6,
  },
  alertLevel: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoCard: {
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    marginLeft: 12,
  },
  voiceStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  voiceStatusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  voiceStatusInfo: {
    marginLeft: 12,
  },
  voiceStatusLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  voiceStatusValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  helpCountBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  helpCountText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  permissionWarning: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  helpHint: {
    fontSize: 12,
    marginTop: 8,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  apiStatusContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  healthButton: {
    marginBottom: 8,
  },
  apiStatus: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
});

