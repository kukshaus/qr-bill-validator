/**
 * Modern Validation Results Component
 * Displays QR Bill validation results in a modern iOS-style interface
 */

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Alert, TouchableOpacity } from 'react-native';
import { Text, Button, Surface } from 'react-native-paper';
import QRCode from 'react-native-qrcode-svg';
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

  const renderAddressDetails = (addressData: any, label: string) => {
    if (!addressData) {
      return (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>Not specified</Text>
        </View>
      );
    }

    return (
      <View style={styles.addressGroup}>
        {addressData.name && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{addressData.name}</Text>
          </View>
        )}
        {addressData.streetOrAddressLine1 && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Street / Address Line 1</Text>
            <Text style={styles.infoValue}>{addressData.streetOrAddressLine1}</Text>
          </View>
        )}
        {addressData.houseNumberOrAddressLine2 && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>House Number / Address Line 2</Text>
            <Text style={styles.infoValue}>{addressData.houseNumberOrAddressLine2}</Text>
          </View>
        )}
        {addressData.postalCode && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Postal Code</Text>
            <Text style={styles.infoValue}>{addressData.postalCode}</Text>
          </View>
        )}
        {addressData.city && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>City</Text>
            <Text style={styles.infoValue}>{addressData.city}</Text>
          </View>
        )}
        {addressData.country && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Country</Text>
            <Text style={styles.infoValue}>{addressData.country}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* QR Code Display Header */}
      <View style={styles.qrCodeSection}>
        <View style={[styles.successIcon, { backgroundColor: isValid ? '#34C759' : '#FF3B30' }]}>
          <Text style={styles.successIconText}>
            {isValid ? '✓' : '⚠️'}
          </Text>
        </View>
        
        <Text style={styles.qrTitle}>
          {!isValid ? 'DO NOT USE FOR PAYMENT' : 'Swiss QR Bill'}
        </Text>
        
        <Text style={styles.qrSubtitle}>
          {new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
        
        {/* QR Code Display */}
        {rawQRData && (
          <View style={styles.qrCodeContainer}>
            <QRCode
              value={rawQRData}
              size={200}
              backgroundColor="white"
              color="black"
            />
          </View>
        )}
      </View>

      {/* Validation Summary - Simplified */}
      <Surface style={styles.section} elevation={0}>
        <View style={styles.summaryHeader}>
          <Text style={styles.sectionTitle}>Validation Status</Text>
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
      </Surface>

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
            {renderAddressDetails(parsedData.ultimateCreditor, 'Creditor')}
          </View>

          {/* Debtor Information */}
          {parsedData.ultimateDebtor && (
            <View style={styles.infoGroup}>
              <Text style={styles.groupTitle}>Debtor Information</Text>
              {renderAddressDetails(parsedData.ultimateDebtor, 'Debtor')}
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  
  // QR Code Display Section
  qrCodeSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  successIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successIconText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  qrTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
    textAlign: 'center',
  },
  qrSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 24,
    textAlign: 'center',
  },
  qrCodeContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  transactionInfo: {
    alignItems: 'center',
    marginTop: 8,
  },
  transactionLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  transactionId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    fontFamily: 'monospace',
  },
  transactionDetails: {
    width: '100%',
    marginTop: 20,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  transactionRowHeader: {
    width: 80,
  },
  transactionRowLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'left',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  transactionRowContent: {
    flex: 1,
  },
  transactionRowName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  transactionRowDetail: {
    fontSize: 14,
    color: '#8E8E93',
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 2,
    borderTopColor: '#007AFF',
    marginTop: 8,
  },
  amountLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  amountValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF',
  },
  qrActionButtons: {
    width: '100%',
    marginTop: 24,
    gap: 12,
  },
  primaryActionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryActionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryActionButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  secondaryActionButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '500',
  },
  
  // Summary Section
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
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
  addressGroup: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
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
