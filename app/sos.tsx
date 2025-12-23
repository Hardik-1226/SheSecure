import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import SOSButton from '@/components/ui/sos-button';
import { useAppContext } from '@/context/AppContext';

export default function SOSScreen() {
  const { triggerSOS } = useAppContext();
  const [isSending, setIsSending] = React.useState(false);

  const handleSOSPress = async () => {
    if (isSending) return;
    setIsSending(true);
    try {
      await triggerSOS();
    } finally {
      setIsSending(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>Emergency SOS</ThemedText>
      <ThemedText style={styles.description}>
        Press the button below to trigger an emergency alert.{'\n\n'}
        This will save your location and notify emergency services.
      </ThemedText>
      <View style={styles.buttonWrap}>
        <SOSButton onPress={handleSOSPress} disabled={isSending} />
        {isSending && (
          <ThemedText style={styles.sendingText}>Sending SOS...</ThemedText>
        )}
      </View>
      <ThemedText style={styles.warning}>
        ⚠️ Only use in genuine emergencies
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center',
    padding: 20, 
    gap: 16 
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
    opacity: 0.8,
  },
  buttonWrap: { 
    marginTop: 40,
    marginBottom: 40, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  sendingText: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
  warning: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.6,
    fontStyle: 'italic',
  },
});
