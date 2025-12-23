// SOS Emergency Screen
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Animated,
  Vibration,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAppContext } from '@/context/AppContext';
import { useLocation } from '@/hooks/useLocation';
import * as Haptics from 'expo-haptics';

export default function SOSScreen() {
  const [isTriggering, setIsTriggering] = useState(false);
  const { triggerSOS } = useAppContext();
  const { getLocation } = useLocation();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handleSOS = async () => {
    Alert.alert(
      'Trigger SOS',
      'Are you sure you want to send an emergency alert?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: async () => {
            setIsTriggering(true);
            Vibration.vibrate([0, 500, 100, 500]);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

            // Get current location
            const location = await getLocation();

            try {
              await triggerSOS('Emergency SOS triggered from app');
              Alert.alert(
                'SOS Sent',
                'Your emergency contacts have been notified with your location.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to send SOS. Please try again.');
            } finally {
              setIsTriggering(false);
            }
          },
        },
      ]
    );
  };

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Emergency SOS
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Press the button below to send an emergency alert to your contacts
        </ThemedText>

        <View style={styles.sosButtonContainer}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Button
              title="SOS"
              onPress={handleSOS}
              variant="sos"
              loading={isTriggering}
              style={styles.sosButton}
              textStyle={styles.sosButtonText}
            />
          </Animated.View>
        </View>

        <Card style={styles.infoCard}>
          <ThemedText style={styles.infoTitle}>What happens when you press SOS?</ThemedText>
          <ThemedText style={styles.infoText}>
            • Your current location will be captured{'\n'}
            • Emergency contacts will be notified{'\n'}
            • Alert will be sent to nearest police station{'\n'}
            • Your device will start tracking your location
          </ThemedText>
        </Card>

        <Card style={styles.contactsCard}>
          <ThemedText style={styles.contactsTitle}>Emergency Contacts</ThemedText>
          <ThemedText style={styles.contactsText}>
            Your emergency contacts will receive the SOS alert with your location.
          </ThemedText>
        </Card>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    opacity: 0.7,
  },
  sosButtonContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  sosButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    padding: 0,
  },
  sosButtonText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  infoCard: {
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.8,
  },
  contactsCard: {
    marginTop: 8,
  },
  contactsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  contactsText: {
    fontSize: 14,
    opacity: 0.8,
  },
});

