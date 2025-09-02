/**
 * Validation Screen Component
 * Displays validation results and parsed QR bill data
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { ValidationResults } from '../components/ValidationResults';
import { QRBillParser } from '../services/QRBillParser';
import { QRBillValidator } from '../services/QRBillValidator';
import { ValidationResult } from '../types/QRBill';

interface ValidationScreenProps {
  qrData: string;
  onScanAnother: () => void;
  onGoBack?: () => void;
}

export const ValidationScreen: React.FC<ValidationScreenProps> = ({
  qrData,
  onScanAnother,
  onGoBack,
}) => {
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const validateQRBill = async () => {
      try {
        setIsLoading(true);
        
        // Parse the QR code data
        const parsedData = QRBillParser.parseQRCode(qrData);
        
        if (!parsedData) {
          // If parsing failed, create an error result
          setValidationResult({
            isValid: false,
            errors: [{
              field: 'qrCode',
              code: 'PARSING_FAILED',
              message: 'Failed to parse QR code data. Please ensure this is a valid Swiss QR bill.',
              severity: 'error'
            }],
            warnings: [],
            rawQRData: qrData
          });
        } else {
          // Validate the parsed data
          const result = QRBillValidator.validateQRBill(parsedData, qrData);
          setValidationResult(result);
        }
      } catch (error) {
        console.error('Validation error:', error);
        setValidationResult({
          isValid: false,
          errors: [{
            field: 'validation',
            code: 'VALIDATION_ERROR',
            message: 'An error occurred during validation. Please try again.',
            severity: 'error'
          }],
          warnings: [],
          rawQRData: qrData
        });
      } finally {
        setIsLoading(false);
      }
    };

    validateQRBill();
  }, [qrData]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color="#007AFF" style={styles.loadingIndicator} />
            <Text style={styles.loadingText}>
              Validating QR Bill...
            </Text>
            <Text style={styles.loadingSubtext}>
              Parsing and validating against SIX requirements
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (!validationResult) {
    return (
      <View style={styles.errorContainer}>
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>
            Validation Failed
          </Text>
          <Text style={styles.errorSubtext}>
            Unable to validate the QR bill. Please try again.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ValidationResults
      validationResult={validationResult}
      onScanAnother={onScanAnother}
      onGoBack={onGoBack}
    />
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    padding: 24,
  },
  loadingCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 32,
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingIndicator: {
    marginBottom: 20,
  },
  loadingText: {
    marginBottom: 8,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  loadingSubtext: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 15,
    lineHeight: 20,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    padding: 24,
  },
  errorCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  errorText: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#FF3B30',
    fontSize: 18,
    fontWeight: '600',
  },
  errorSubtext: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 15,
    lineHeight: 20,
  },
});
