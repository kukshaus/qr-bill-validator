/**
 * QR Bill Validator App
 * Main application component with navigation and state management
 */

import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Alert } from 'react-native';
import { PaperProvider, MD3DarkTheme, Appbar } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import { HomeScreen } from './src/screens/HomeScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { ValidationScreen } from './src/screens/ValidationScreen';
import { ImageProcessingService } from './src/services/ImageProcessingService';
import RealZXingProcessor, { ZXingResult } from './src/components/RealZXingProcessor';

// Custom theme with Swiss-inspired colors and iOS styling

type AppState = 'home' | 'scanner' | 'validation';

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#007AFF',
    secondary: '#5856D6',
    tertiary: '#AF52DE',
    surface: '#1C1C1E',
    surfaceVariant: '#2C2C2E',
    background: '#000000',
    onBackground: '#FFFFFF',
    onSurface: '#FFFFFF',
    onPrimary: '#FFFFFF',
    outline: '#3A3A3C',
    outlineVariant: '#48484A',
  },
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppState>('home');
  const [qrData, setQrData] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [useZXingProcessing, setUseZXingProcessing] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState<string>('');

  const handleScanQRCode = () => {
    setCurrentScreen('scanner');
  };

  const handleUploadImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant access to your photo library to upload QR bill images.',
          [
            { text: 'Settings', onPress: () => ImagePicker.requestMediaLibraryPermissionsAsync() },
            { text: 'Cancel', style: 'cancel' }
          ]
        );
        return;
      }

      // Launch image picker directly
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        setIsProcessingImage(true);
        setSelectedImageUri(result.assets[0].uri);
        
        // Show option to use ZXing processing or camera scanner
        Alert.alert(
          '🦓 QR Code Processing',
          'Choose processing method for your image:',
          [
            {
              text: '🦓 Use ZXing Processing',
              onPress: () => {
                setUseZXingProcessing(true);
                console.log('🦓 Starting ZXing processing...');
              }
            },
            {
              text: '📱 Use Camera Scanner',
              onPress: () => {
                setIsProcessingImage(false);
                setCurrentScreen('scanner');
              }
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                setIsProcessingImage(false);
                setSelectedImageUri('');
              }
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image from library');
      setIsProcessingImage(false);
    }
  };

  const handleScanComplete = (data: string) => {
    setQrData(data);
    setCurrentScreen('validation');
  };

  const handleBackToHome = () => {
    setCurrentScreen('home');
    setQrData('');
  };

  const handleScanAnother = () => {
    setCurrentScreen('scanner');
    setQrData('');
  };

  const handleZXingResult = (result: any) => {
    console.log('🦓 ZXing processing result:', result);
    
    if (result.success && result.qrData) {
      setQrData(result.qrData);
      setUseZXingProcessing(false);
      setSelectedImageUri('');
      setIsProcessingImage(false);
      setCurrentScreen('validation');
    } else {
      Alert.alert(
        'QR Code Not Found',
        result.error || 'Could not extract QR code from the selected image. Please try using the camera scanner instead.',
        [
          { text: 'Use Camera', onPress: () => {
            setUseZXingProcessing(false);
            setSelectedImageUri('');
            setIsProcessingImage(false);
            setCurrentScreen('scanner');
          }},
          { text: 'Try Another Image', onPress: () => {
            setUseZXingProcessing(false);
            setSelectedImageUri('');
            setIsProcessingImage(false);
            handleUploadImage();
          }},
          { text: 'OK', style: 'cancel', onPress: () => {
            setUseZXingProcessing(false);
            setSelectedImageUri('');
            setIsProcessingImage(false);
          }}
        ]
      );
    }
  };

  const handleZXingError = (error: string) => {
    console.error('🦓 ZXing processing error:', error);
    
    Alert.alert(
      'Processing Error',
      'Failed to process the selected image. Please try again or use the camera scanner.',
      [
        { text: 'Use Camera', onPress: () => {
          setUseZXingProcessing(false);
          setSelectedImageUri('');
          setIsProcessingImage(false);
          setCurrentScreen('scanner');
        }},
        { text: 'OK', style: 'cancel', onPress: () => {
          setUseZXingProcessing(false);
          setSelectedImageUri('');
          setIsProcessingImage(false);
        }}
      ]
    );
  };

  const getAppBarTitle = (): string => {
    switch (currentScreen) {
      case 'home':
        return 'QR Bill Validator';
      case 'scanner':
        return 'Scan QR Code';
      case 'validation':
        return 'Validation Results';
      default:
        return 'QR Bill Validator';
    }
  };

  const showBackButton = currentScreen !== 'home';

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomeScreen
            onScanQRCode={handleScanQRCode}
            onUploadImage={handleUploadImage}
            isProcessingImage={isProcessingImage}
          />
        );
      case 'scanner':
        return (
          <ScannerScreen
            onScanComplete={handleScanComplete}
            onBack={handleBackToHome}
            isImageUpload={false}
          />
        );
      case 'validation':
        return (
          <ValidationScreen
            qrData={qrData}
            onScanAnother={handleScanAnother}
            onGoBack={handleBackToHome}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <View style={styles.container}>
          {currentScreen !== 'scanner' && (
            <Appbar.Header style={styles.header}>
              {showBackButton && (
                <Appbar.BackAction onPress={handleBackToHome} iconColor="#FFFFFF" />
              )}
              <Appbar.Content title={getAppBarTitle()} titleStyle={styles.headerTitle} />
            </Appbar.Header>
          )}
          
          <View style={styles.content}>
            {renderCurrentScreen()}
          </View>
          
          {/* ZXing Processing Component */}
          {useZXingProcessing && selectedImageUri && (
            <RealZXingProcessor
              imageUri={selectedImageUri}
              onResult={handleZXingResult}
              onError={handleZXingError}
            />
          )}
          
          <StatusBar style="light" />
        </View>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
  },
  header: {
    backgroundColor: '#1C1C1E',
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
});
