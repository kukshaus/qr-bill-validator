/**
 * QR Code Scanner Component
 * Handles camera-based QR code scanning for Swiss QR bills
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Alert, TouchableOpacity } from 'react-native';
import { Camera, CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { Button, ActivityIndicator } from 'react-native-paper';
import { QRCodeScanResult } from '../types/QRBill';

interface QRScannerProps {
  onScanComplete: (result: QRCodeScanResult) => void;
  onCancel: () => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScanComplete, onCancel }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleBarCodeScanned = ({ type, data }: BarcodeScanningResult) => {
    if (scanned) return;
    
    setScanned(true);
    setIsLoading(true);

    // Check if this is a QR code
    if (type === 'qr') {
      // Validate that it starts with the Swiss QR bill identifier
      if (data.startsWith('SPC\n') || data.startsWith('SPC\r\n')) {
        onScanComplete({ type: 'success', data });
      } else {
        Alert.alert(
          'Invalid QR Code',
          'This is not a valid Swiss QR bill. Please scan a Swiss QR bill code.',
          [{ text: 'Try Again', onPress: () => setScanned(false) }]
        );
      }
    } else {
      Alert.alert(
        'Not a QR Code',
        'Please scan a QR code, not a barcode.',
        [{ text: 'Try Again', onPress: () => setScanned(false) }]
      );
    }
    
    setIsLoading(false);
  };

  if (!permission) {
    // Camera permissions are still loading
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
        <Text style={styles.message}>Loading camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          Camera access is required to scan QR codes
        </Text>
        <Button mode="contained" onPress={requestPermission} style={styles.button}>
          Grant Permission
        </Button>
        <Button mode="outlined" onPress={onCancel} style={styles.button}>
          Cancel
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        enableTorch={torchEnabled}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onCancel}>
            <Text style={styles.backButtonText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan QR Code</Text>
          <TouchableOpacity 
            style={[styles.torchButton, torchEnabled && styles.torchButtonActive]} 
            onPress={() => setTorchEnabled(!torchEnabled)}
          >
            <Text style={[styles.torchButtonText, torchEnabled && styles.torchButtonTextActive]}>
              {torchEnabled ? '🔦' : '💡'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Scanning Overlay */}
        <View style={styles.scanningArea}>
          <View style={styles.scanFrame}>
            {/* Corner brackets */}
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            
            {/* Scanning line animation */}
            <View style={styles.scanLine} />
          </View>
        </View>

        {/* Bottom Instructions */}
        <View style={styles.bottomContainer}>
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionTitle}>Swiss QR Bill Scanner</Text>
            <Text style={styles.instructionText}>
              Position the QR code within the frame
            </Text>
            {isLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#007AFF" />
                <Text style={styles.loadingText}>Processing...</Text>
              </View>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  torchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  torchButtonActive: {
    backgroundColor: 'rgba(0, 122, 255, 0.8)',
  },
  torchButtonText: {
    fontSize: 18,
  },
  torchButtonTextActive: {
    opacity: 1,
  },
  // Scanning Area
  scanningArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 280,
    height: 280,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#007AFF',
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: '#007AFF',
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#007AFF',
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: '#007AFF',
    borderBottomRightRadius: 8,
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 20,
    right: 20,
    height: 2,
    backgroundColor: '#007AFF',
    opacity: 0.8,
  },
  // Bottom Section
  bottomContainer: {
    paddingHorizontal: 20,
    paddingBottom: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  instructionContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(28, 28, 30, 0.9)',
    padding: 24,
    borderRadius: 16,
  },
  instructionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  instructionText: {
    color: '#8E8E93',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  loadingText: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '600',
  },
  // Permission UI
  message: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  button: {
    marginVertical: 10,
    minWidth: 200,
    borderRadius: 12,
  },
});
