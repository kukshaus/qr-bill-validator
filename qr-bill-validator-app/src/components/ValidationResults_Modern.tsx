/**
 * Modern Validation Results Component
 * Displays QR Bill validation results in a modern iOS-style interface
 */

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Alert, TouchableOpacity } from 'react-native';
import { Text, Button, Surface } from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';
import { ValidationResult, QRBillData } from '../types/QRBill';
import { QRBillFieldMapper } from '../services/QRBillFieldMapper';

interface ValidationResultsProps {
  validationResult: ValidationResult;
  onScanAnother: () => void;
  onGoBack?: () => void;
}

export const ValidationResults: React.FC<ValidationResultsProps> = ({
  validationResult,
  onScanAnother,
  onGoBack,
}) => {
  const { isValid, errors, warnings, parsedData, rawQRData } = validationResult;
  const [showRawData, setShowRawData] = useState(false);

  const copyToClipboard = async () => {
    if (rawQRData) {
      try {
        await Clipboard.setStringAsync(rawQRData);
        Alert.alert('Copied!', 'Raw QR data has been copied to clipboard.');
      } catch (error) {
        Alert.alert('Error', 'Failed to copy to clipboard.');
      }
    }
  };

  const getErrorLineNumbers = () => {
    return QRBillFieldMapper.getErrorLineNumbers(errors);
  };

  const getErrorsForLine = (lineNumber: number) => {
    return QRBillFieldMapper.getErrorsForLine(lineNumber, errors);
  };

  const formatAmount = (amount?: string, currency?: string): string => {
    if (!amount || !currency) return 'Not specified';
    const numAmount = parseFloat(amount);
    return `${numAmount.toFixed(2)} ${currency}`;
  };

  const formatAddress = (addressData: any): string => {
    if (!addressData) return 'Not specified';
    
    const parts = [
      addressData.name,
      addressData.streetOrAddressLine1,
      addressData.houseNumberOrAddressLine2,
      addressData.postalCode,
      addressData.city,
      addressData.country,
    ].filter(Boolean);
    
    return parts.join(', ');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Status Header */}
      <View style={styles.statusSection}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>Validation Result</Text>
          <View style={[styles.statusBadge, { backgroundColor: isValid ? '#34C759' : '#FF3B30' }]}>
            <Text style={styles.statusBadgeText}>
              {isValid ? '✓ Valid' : '✗ Invalid'}
            </Text>
          </View>
        </View>
        
        {!isValid && (
          <Text style={styles.errorSummary}>
            {errors.filter(e => e.severity === 'error').length} error(s) found
          </Text>
        )}
        
        {warnings.length > 0 && (
          <Text style={styles.warningSummary}>
            {warnings.length} warning(s) found
          </Text>
        )}
      </View>

      {/* Issues Section */}
      {(errors.length > 0 || warnings.length > 0) && (
        <Surface style={styles.section} elevation={0}>
          <Text style={styles.sectionTitle}>Issues Found</Text>
          
          {errors.filter(e => e.severity === 'error').map((error, index) => (
            <View key={index} style={[styles.issueItem, styles.errorItem]}>
              <View style={styles.issueHeader}>
                <View style={styles.errorBadge}>
                  <Text style={styles.errorBadgeText}>ERROR</Text>
                </View>
              </View>
              <Text style={styles.issueMessage}>{error.message}</Text>
              <Text style={styles.issueField}>Field: {error.field}</Text>
            </View>
          ))}

          {warnings.map((warning, index) => (
            <View key={index} style={[styles.issueItem, styles.warningItem]}>
              <View style={styles.issueHeader}>
                <View style={styles.warningBadge}>
                  <Text style={styles.warningBadgeText}>WARNING</Text>
                </View>
              </View>
              <Text style={styles.issueMessage}>{warning.message}</Text>
              <Text style={styles.issueField}>Field: {warning.field}</Text>
            </View>
          ))}
        </Surface>
      )}

      {/* QR Bill Information */}
      {parsedData && (
        <Surface style={styles.section} elevation={0}>
          <Text style={styles.sectionTitle}>QR Bill Information</Text>

          {/* Payment Information */}
          <View style={styles.infoGroup}>
            <Text style={styles.groupTitle}>Payment Information</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Amount</Text>
              <Text style={styles.infoValue}>
                {formatAmount(parsedData.paymentAmountInformation.amount, parsedData.paymentAmountInformation.currency)}
              </Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>IBAN</Text>
              <Text style={styles.infoValue}>{parsedData.creditorInformation.iban}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Reference Type</Text>
              <Text style={styles.infoValue}>{parsedData.paymentReference.type}</Text>
            </View>
            
            {parsedData.paymentReference.reference && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Reference</Text>
                <Text style={styles.infoValue}>{parsedData.paymentReference.reference}</Text>
              </View>
            )}
          </View>

          {/* Creditor Information */}
          <View style={styles.infoGroup}>
            <Text style={styles.groupTitle}>Creditor Information</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Creditor</Text>
              <Text style={styles.infoValue}>{formatAddress(parsedData.ultimateCreditor)}</Text>
            </View>
          </View>

          {/* Debtor Information */}
          {parsedData.ultimateDebtor && (
            <View style={styles.infoGroup}>
              <Text style={styles.groupTitle}>Debtor Information</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Debtor</Text>
                <Text style={styles.infoValue}>{formatAddress(parsedData.ultimateDebtor)}</Text>
              </View>
            </View>
          )}

          {/* Additional Information */}
          {parsedData.additionalInformation && (
            <View style={styles.infoGroup}>
              <Text style={styles.groupTitle}>Additional Information</Text>
              {parsedData.additionalInformation.unstructuredMessage && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Message</Text>
                  <Text style={styles.infoValue}>{parsedData.additionalInformation.unstructuredMessage}</Text>
                </View>
              )}
              {parsedData.additionalInformation.billInformation && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Bill Information</Text>
                  <Text style={styles.infoValue}>{parsedData.additionalInformation.billInformation}</Text>
                </View>
              )}
            </View>
          )}
        </Surface>
      )}

      {/* Raw QR Data Section */}
      {rawQRData && (
        <Surface style={styles.section} elevation={0}>
          <TouchableOpacity 
            style={styles.rawDataHeader} 
            onPress={() => setShowRawData(!showRawData)}
          >
            <Text style={styles.sectionTitle}>Raw QR Code Data</Text>
            <Text style={styles.expandIcon}>{showRawData ? '▼' : '▶'}</Text>
          </TouchableOpacity>
          
          <Text style={styles.rawDataDescription}>
            Original scanned QR code content
          </Text>

          {showRawData && (
            <View style={styles.rawDataContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                <View style={styles.rawDataContent}>
                  {rawQRData.split('\n').map((line, index) => {
                    const lineNumber = index + 1;
                    const errorLineNumbers = getErrorLineNumbers();
                    const hasError = errorLineNumbers.has(lineNumber);
                    const lineErrors = hasError ? getErrorsForLine(lineNumber) : [];
                    
                    return (
                      <View key={index}>
                        <View style={[
                          styles.rawDataLine,
                          hasError && styles.rawDataLineError
                        ]}>
                          <Text style={[
                            styles.lineNumber,
                            hasError && styles.lineNumberError
                          ]}>
                            {String(lineNumber).padStart(2, '0')}
                          </Text>
                          <Text style={[
                            styles.rawDataText,
                            hasError && styles.rawDataTextError
                          ]}>
                            {line || ' '}
                          </Text>
                          {hasError && (
                            <Text style={styles.errorIndicator}>⚠️</Text>
                          )}
                        </View>
                        {hasError && lineErrors.length > 0 && (
                          <View style={styles.lineErrorContainer}>
                            {lineErrors.map((error, errorIndex) => (
                              <Text key={errorIndex} style={styles.lineErrorText}>
                                • {error.message}
                              </Text>
                            ))}
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
              
              <TouchableOpacity style={styles.copyButton} onPress={copyToClipboard}>
                <Text style={styles.copyButtonText}>📋 Copy Raw Data</Text>
              </TouchableOpacity>
            </View>
          )}
        </Surface>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        {onGoBack && (
          <Button 
            mode="outlined" 
            onPress={onGoBack} 
            style={styles.secondaryButton}
            labelStyle={styles.secondaryButtonLabel}
            textColor="#007AFF"
          >
            ← Back to Home
          </Button>
        )}
        
        <Button 
          mode="contained" 
          onPress={onScanAnother} 
          style={styles.primaryButton}
          labelStyle={styles.primaryButtonLabel}
          buttonColor="#007AFF"
        >
          📱 Scan Another QR Code
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  
  // Status Section
  statusSection: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 16,
    padding: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  errorSummary: {
    color: '#FF3B30',
    fontSize: 15,
    marginTop: 4,
  },
  warningSummary: {
    color: '#FF9500',
    fontSize: 15,
    marginTop: 4,
  },

  // Section Styles
  section: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 16,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },

  // Issues
  issueItem: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  errorItem: {
    backgroundColor: '#2C1B1B',
    borderLeftColor: '#FF3B30',
  },
  warningItem: {
    backgroundColor: '#2C2519',
    borderLeftColor: '#FF9500',
  },
  issueHeader: {
    marginBottom: 8,
  },
  errorBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  errorBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  warningBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  warningBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  issueMessage: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 6,
    lineHeight: 20,
  },
  issueField: {
    color: '#8E8E93',
    fontSize: 13,
    fontStyle: 'italic',
  },

  // Information Display
  infoGroup: {
    marginBottom: 20,
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 15,
    color: '#8E8E93',
    flex: 1,
  },
  infoValue: {
    fontSize: 15,
    color: '#FFFFFF',
    flex: 2,
    textAlign: 'right',
  },

  // Raw Data
  rawDataHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  expandIcon: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  rawDataDescription: {
    color: '#8E8E93',
    fontSize: 14,
    marginBottom: 16,
  },
  rawDataContainer: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
  },
  rawDataContent: {
    flexDirection: 'column',
  },
  rawDataLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 2,
  },
  rawDataLineError: {
    backgroundColor: '#2C1B1B',
    marginHorizontal: -8,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#FF3B30',
  },
  lineNumber: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#8E8E93',
    marginRight: 12,
    minWidth: 30,
    textAlign: 'right',
    backgroundColor: '#3A3A3C',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  lineNumberError: {
    backgroundColor: '#FF3B30',
    color: '#FFFFFF',
    fontWeight: '600',
  },
  rawDataText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#FFFFFF',
    flex: 1,
    minHeight: 16,
  },
  rawDataTextError: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  errorIndicator: {
    marginLeft: 8,
    fontSize: 12,
  },
  lineErrorContainer: {
    backgroundColor: '#2C1B1B',
    marginLeft: 42,
    marginBottom: 4,
    padding: 8,
    borderRadius: 6,
    borderLeftWidth: 2,
    borderLeftColor: '#FF3B30',
  },
  lineErrorText: {
    fontSize: 11,
    color: '#FF6B6B',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  copyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  copyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  // Actions
  actionsSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 12,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 4,
  },
  primaryButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: 4,
    borderColor: '#007AFF',
    borderWidth: 1.5,
  },
  secondaryButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
});
