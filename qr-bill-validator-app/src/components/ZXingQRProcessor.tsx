/**
 * ZXing QR Processor Component
 * Optional component for real ZXing QR processing when needed
 * 
 * This component can be used when you want actual ZXing processing
 * instead of just guidance. It's completely optional and privacy-focused.
 */

import React, { useState, useCallback } from 'react';
import { View, Alert } from 'react-native';
import { Button, Dialog, Portal, Text, ActivityIndicator } from 'react-native-paper';
import { ZXingProcessor, QRCodeExtractionResult } from '../services/ReactNativeZXingService';

interface ZXingQRProcessorProps {
  imageBase64?: string;
  onQRDetected: (qrData: string) => void;
  onProcessingComplete: () => void;
  visible: boolean;
}

export const ZXingQRProcessor: React.FC<ZXingQRProcessorProps> = ({
  imageBase64,
  onQRDetected,
  onProcessingComplete,
  visible
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('Initializing ZXing...');

  const handleZXingResult = useCallback((result: QRCodeExtractionResult) => {
    setIsProcessing(false);
    if (result.success && result.qrData) {
      onQRDetected(result.qrData);
    } else {
      Alert.alert(
        'ZXing Processing Complete',
        'No QR code detected with ZXing. The camera scanner provides the most reliable detection.',
        [{ text: 'OK', onPress: onProcessingComplete }]
      );
    }
  }, [onQRDetected, onProcessingComplete]);

  const handleZXingError = useCallback((error: string) => {
    setIsProcessing(false);
    Alert.alert(
      'ZXing Processing',
      `${error}\n\nThe camera scanner provides reliable QR detection.`,
      [{ text: 'OK', onPress: onProcessingComplete }]
    );
  }, [onProcessingComplete]);

  const startZXingProcessing = () => {
    if (!imageBase64) {
      handleZXingError('No image data available for ZXing processing');
      return;
    }
    
    setIsProcessing(true);
    setProcessingStatus('Processing with ZXing (Zebra Crossing)...');
  };

  return (
    <Portal>
      <Dialog visible={visible} dismissable={false}>
        <Dialog.Title>🦓 ZXing QR Processing</Dialog.Title>
        <Dialog.Content>
          <View style={{ alignItems: 'center', paddingVertical: 20 }}>
            {isProcessing && (
              <>
                <ActivityIndicator size="large" />
                <Text style={{ marginTop: 16, textAlign: 'center' }}>
                  {processingStatus}
                </Text>
                <Text style={{ marginTop: 8, fontSize: 12, opacity: 0.7, textAlign: 'center' }}>
                  🔒 All processing happens locally on your device
                </Text>
              </>
            )}
            
            {!isProcessing && (
              <View style={{ alignItems: 'center' }}>
                <Text style={{ textAlign: 'center', marginBottom: 16 }}>
                  Ready to process QR code with ZXing (Zebra Crossing) - the industry standard library used by Google and countless applications.
                </Text>
                <Text style={{ fontSize: 12, opacity: 0.7, textAlign: 'center' }}>
                  🔒 100% local processing - no data leaves your device
                </Text>
              </View>
            )}
          </View>
        </Dialog.Content>
        <Dialog.Actions>
          {!isProcessing && (
            <>
              <Button onPress={onProcessingComplete}>
                Use Camera Instead
              </Button>
              <Button mode="contained" onPress={startZXingProcessing}>
                Process with ZXing
              </Button>
            </>
          )}
        </Dialog.Actions>
      </Dialog>

      {/* Hidden ZXing processor */}
      {isProcessing && imageBase64 && (
        <ZXingProcessor
          base64Image={imageBase64}
          onResult={handleZXingResult}
          onError={handleZXingError}
        />
      )}
    </Portal>
  );
};

export default ZXingQRProcessor;
