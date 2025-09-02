/**
 * Scanner Screen Component
 * Handles QR code scanning and image upload functionality
 */

import React, { useState } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { Card, Text, Button, ActivityIndicator } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { QRScanner } from '../components/QRScanner';
import { QRCodeScanResult } from '../types/QRBill';
import { ImageProcessingService } from '../services/ImageProcessingService';

interface ScannerScreenProps {
  onScanComplete: (qrData: string) => void;
  onBack: () => void;
  isImageUpload?: boolean;
}

export const ScannerScreen: React.FC<ScannerScreenProps> = ({
  onScanComplete,
  onBack,
  isImageUpload = false,
}) => {
  const [isScanning, setIsScanning] = useState(!isImageUpload);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScanResult = (result: QRCodeScanResult) => {
    if (result.type === 'success' && result.data) {
      onScanComplete(result.data);
    } else {
      Alert.alert('Scan Error', result.error || 'Failed to scan QR code');
    }
  };

  const handleImagePicker = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant access to your photo library to upload QR bill images.'
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        setIsProcessing(true);
        
        try {
          // Process the image for QR code extraction
          const extractionResult = await ImageProcessingService.extractQRCodeFromImage(
            result.assets[0].uri,
            {
              maxWidth: 800,
              quality: 0.8
            }
          );
          
          if (extractionResult.success && extractionResult.qrData) {
            onScanComplete(extractionResult.qrData);
          } else {
            Alert.alert(
              'QR Code Not Found', 
              extractionResult.error || 'Could not extract QR code from the selected image.',
              [
                { text: 'Try Camera', onPress: () => setIsScanning(true) },
                { text: 'Choose Another Image', onPress: handleImagePicker },
                { text: 'Go Back', onPress: onBack }
              ]
            );
          }
        } catch (error) {
          Alert.alert(
            'Processing Error',
            'Failed to process the selected image. Please try again.',
            [
              { text: 'Try Camera', onPress: () => setIsScanning(true) },
              { text: 'Go Back', onPress: onBack }
            ]
          );
        } finally {
          setIsProcessing(false);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image from library');
      setIsProcessing(false);
    }
  };

  if (isImageUpload && !isScanning) {
    return (
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.title}>
              Upload QR Bill Image
            </Text>
            <Text variant="bodyLarge" style={styles.subtitle}>
              Select an image containing a Swiss QR bill from your photo library
            </Text>
            
            {isProcessing && (
              <View style={styles.processingContainer}>
                <ActivityIndicator size="large" style={styles.loadingIndicator} />
                <Text variant="bodyMedium" style={styles.processingText}>
                  Processing image for QR code...
                </Text>
                <Text variant="bodySmall" style={styles.processingSubtext}>
                  This may take a few seconds
                </Text>
              </View>
            )}
            
            <Button
              mode="contained"
              onPress={handleImagePicker}
              style={styles.button}
              icon="image"
              disabled={isProcessing}
            >
              Choose from Photo Library
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => setIsScanning(true)}
              style={styles.button}
              icon="camera"
              disabled={isProcessing}
            >
              Use Camera Instead
            </Button>
            
            <Button
              mode="text"
              onPress={onBack}
              style={styles.button}
              icon="arrow-left"
              disabled={isProcessing}
            >
              Back to Home
            </Button>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <QRScanner
      onScanComplete={handleScanResult}
      onCancel={onBack}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 24,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 32,
    color: '#8E8E93',
    fontSize: 16,
    lineHeight: 22,
  },
  processingContainer: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 16,
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
  },
  loadingIndicator: {
    marginBottom: 12,
  },
  processingText: {
    textAlign: 'center',
    marginBottom: 4,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  processingSubtext: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 14,
  },
  button: {
    marginVertical: 8,
    borderRadius: 12,
  },
});
