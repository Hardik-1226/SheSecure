import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';

type Props = {
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  disabled?: boolean;
};

export const SOSButton: React.FC<Props> = ({ onPress, style, disabled = false }) => {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[
        styles.button, 
        disabled && styles.buttonDisabled,
        style as any
      ]} 
      accessibilityLabel="SOS Button"
      disabled={disabled}
    >
      <Text style={styles.text}>SOS</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FF4D4D',
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonDisabled: {
    backgroundColor: '#999',
    opacity: 0.6,
  },
  text: {
    color: 'white',
    fontSize: 36,
    fontWeight: '700',
  },
});

export default SOSButton;
