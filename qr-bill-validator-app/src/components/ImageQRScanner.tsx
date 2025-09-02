/**
 * Image QR Scanner Component
 * Allows users to select images from their device to extract QR codes
 */

import React, { useState } from 'react';
import { View, StyleSheet, Alert, Image } from 'react-native';
import { Button, Card, Text, ActivityIndicator } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { BarCodeScanner } from 'expo-barcode-scanner';

interface ImageQRScannerProps {
  onQRCodeScanned: (data: string) => void;
  onClose: () => void;
}

export const ImageQRScanner: React.FC<ImageQRScannerProps> = ({
  onQRCodeScanned,
  onClose,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Sorry, we need camera roll permissions to select images for QR code scanning.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const pickImageFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        await processImageForQRCode(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image from gallery.');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Sorry, we need camera permissions to take photos for QR code scanning.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 1,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        await processImageForQRCode(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo.');
    }
  };

  const processImageForQRCode = async (imageUri: string) => {
    setIsProcessing(true);

    try {
      // Note: expo-barcode-scanner doesn't have built-in image processing
      // For production use, you would integrate with a library like:
      // - react-native-qrcode-local-image
      // - @react-native-ml-kit/barcode-scanning
      // - Custom native module with ZXing/OpenCV
      
      // For now, we'll show a placeholder that guides users to use camera instead
      Alert.alert(
        'Feature Coming Soon',
        'Image processing for QR code extraction is not yet implemented. Please use the camera scanner instead.',
        [
          {
            text: 'Use Camera',
            onPress: onClose,
          },
          {
            text: 'OK',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      console.error('Error processing image:', error);
      Alert.alert('Error', 'Failed to process image for QR code.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            Scan QR Code from Image
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Select an image containing a Swiss QR Bill to extract and validate the QR code.
          </Text>

          {selectedImage && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: selectedImage }} style={styles.selectedImage} />
              <Text variant="bodySmall" style={styles.imageLabel}>
                Selected Image
              </Text>
            </View>
          )}

          {isProcessing && (
            <View style={styles.processingContainer}>
              <ActivityIndicator size="large" />
              <Text variant="bodyMedium" style={styles.processingText}>
                Processing image for QR code...
              </Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={pickImageFromGallery}
              style={styles.button}
              icon="image"
              disabled={isProcessing}
            >
              Choose from Gallery
            </Button>

            <Button
              mode="outlined"
              onPress={takePhoto}
              style={styles.button}
              icon="camera"
              disabled={isProcessing}
            >
              Take Photo
            </Button>

            <Button
              mode="text"
              onPress={onClose}
              style={styles.button}
              icon="close"
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </View>

          <Card style={styles.infoCard}>
            <Card.Content>
              <Text variant="titleSmall" style={styles.infoTitle}>
                📱 Implementation Note
              </Text>
              <Text variant="bodySmall" style={styles.infoText}>
                Image processing for QR code extraction requires additional native libraries. 
                For production use, consider integrating:
              </Text>
              <Text variant="bodySmall" style={styles.infoList}>
                • @react-native-ml-kit/barcode-scanning{'\n'}
                • react-native-qrcode-local-image{'\n'}
                • Custom native module with ZXing/OpenCV
              </Text>
            </Card.Content>
          </Card>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 24,
    textAlign: 'center',
    color: '#666',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  selectedImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  imageLabel: {
    color: '#666',
  },
  processingContainer: {
    alignItems: 'center',
    padding: 24,
  },
  processingText: {
    marginTop: 12,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    marginVertical: 4,
  },
  infoCard: {
    marginTop: 24,
    backgroundColor: '#e3f2fd',
  },
  infoTitle: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  infoText: {
    marginBottom: 8,
    color: '#666',
  },
  infoList: {
    color: '#555',
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
