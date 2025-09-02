/**
 * Validation Results Component
 * Displays QR Bill validation results in a user-friendly format
 */

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Alert } from 'react-native';
import { Card, Text, Chip, Divider, List, Button, IconButton } from 'react-native-paper';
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

  // Get error line numbers for highlighting
  const getErrorLineNumbers = () => {
    return QRBillFieldMapper.getErrorLineNumbers(errors);
  };

  // Get errors for a specific line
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
      {/* Validation Status */}
      <View style={styles.statusCard}>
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

      {/* Errors and Warnings */}
      {(errors.length > 0 || warnings.length > 0) && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Issues Found
            </Text>
            
            {errors.filter(e => e.severity === 'error').map((error, index) => (
              <View key={index} style={styles.issueItem}>
                <Chip 
                  icon="alert-circle" 
                  style={styles.errorChip}
                  textStyle={{ color: 'white' }}
                  compact
                >
                  Error
                </Chip>
                <Text variant="bodyMedium" style={styles.issueText}>
                  {error.message}
                </Text>
                <Text variant="bodySmall" style={styles.issueField}>
                  Field: {error.field}
                </Text>
              </View>
            ))}

            {warnings.map((warning, index) => (
              <View key={index} style={styles.issueItem}>
                <Chip 
                  icon="alert" 
                  style={styles.warningChip}
                  textStyle={{ color: 'white' }}
                  compact
                >
                  Warning
                </Chip>
                <Text variant="bodyMedium" style={styles.issueText}>
                  {warning.message}
                </Text>
                <Text variant="bodySmall" style={styles.issueField}>
                  Field: {warning.field}
                </Text>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Parsed Data */}
      {parsedData && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              QR Bill Information
            </Text>

            <List.Section>
              <List.Subheader>Payment Information</List.Subheader>
              <List.Item
                title="Amount"
                description={formatAmount(parsedData.paymentAmountInformation.amount, parsedData.paymentAmountInformation.currency)}
                left={(props) => <List.Icon {...props} icon="currency-eur" />}
              />
              <List.Item
                title="IBAN"
                description={parsedData.creditorInformation.iban}
                left={(props) => <List.Icon {...props} icon="bank" />}
              />
              <List.Item
                title="Reference Type"
                description={parsedData.paymentReference.type}
                left={(props) => <List.Icon {...props} icon="tag" />}
              />
              {parsedData.paymentReference.reference && (
                <List.Item
                  title="Reference"
                  description={parsedData.paymentReference.reference}
                  left={(props) => <List.Icon {...props} icon="identifier" />}
                />
              )}

              <Divider style={styles.divider} />

              <List.Subheader>Creditor Information</List.Subheader>
              <List.Item
                title="Creditor"
                description={formatAddress(parsedData.ultimateCreditor)}
                left={(props) => <List.Icon {...props} icon="account" />}
              />

              {parsedData.ultimateDebtor && (
                <>
                  <Divider style={styles.divider} />
                  <List.Subheader>Debtor Information</List.Subheader>
                  <List.Item
                    title="Debtor"
                    description={formatAddress(parsedData.ultimateDebtor)}
                    left={(props) => <List.Icon {...props} icon="account-outline" />}
                  />
                </>
              )}

              {parsedData.additionalInformation && (
                <>
                  <Divider style={styles.divider} />
                  <List.Subheader>Additional Information</List.Subheader>
                  {parsedData.additionalInformation.unstructuredMessage && (
                    <List.Item
                      title="Message"
                      description={parsedData.additionalInformation.unstructuredMessage}
                      left={(props) => <List.Icon {...props} icon="message-text" />}
                    />
                  )}
                  {parsedData.additionalInformation.billInformation && (
                    <List.Item
                      title="Bill Information"
                      description={parsedData.additionalInformation.billInformation}
                      left={(props) => <List.Icon {...props} icon="file-document" />}
                    />
                  )}
                </>
              )}
            </List.Section>
          </Card.Content>
        </Card>
      )}

      {/* Raw QR Data Section */}
      {rawQRData && (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.rawDataHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Raw QR Code Data
              </Text>
              <IconButton
                icon={showRawData ? "chevron-up" : "chevron-down"}
                onPress={() => setShowRawData(!showRawData)}
                size={20}
              />
            </View>
            
            <Text variant="bodySmall" style={styles.rawDataDescription}>
              Original scanned QR code content
            </Text>

            {showRawData && (
              <View style={styles.rawDataContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                  <View style={styles.rawDataWithLineNumbers}>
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
                            <Text variant="bodySmall" style={[
                              styles.lineNumber,
                              hasError && styles.lineNumberError
                            ]}>
                              {String(lineNumber).padStart(2, '0')}
                            </Text>
                            <Text variant="bodySmall" style={[
                              styles.rawDataText,
                              hasError && styles.rawDataTextError
                            ]}>
                              {line || ' '}
                            </Text>
                            {hasError && (
                              <View style={styles.errorIndicator}>
                                <Text style={styles.errorIndicatorText}>⚠️</Text>
                              </View>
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
                <Button
                  mode="outlined"
                  onPress={copyToClipboard}
                  style={styles.copyButton}
                  icon="content-copy"
                  compact
                >
                  Copy Raw Data
                </Button>
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Action Buttons */}
      <Card style={styles.card}>
        <Card.Content>
          {onGoBack && (
            <Button 
              mode="outlined" 
              onPress={onGoBack} 
              style={styles.actionButton}
              icon="arrow-left"
            >
              Back to Home
            </Button>
          )}
          
          <Button 
            mode="contained" 
            onPress={onScanAnother} 
            style={styles.actionButton}
            icon="qrcode-scan"
          >
            Scan Another QR Code
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    marginBottom: 8,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusChip: {
    marginLeft: 8,
  },
  errorSummary: {
    color: '#F44336',
    marginTop: 8,
  },
  warningSummary: {
    color: '#FF9800',
    marginTop: 4,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  issueItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  errorChip: {
    backgroundColor: '#F44336',
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  warningChip: {
    backgroundColor: '#FF9800',
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  issueText: {
    marginBottom: 4,
  },
  issueField: {
    color: '#666',
    fontStyle: 'italic',
  },
  divider: {
    marginVertical: 8,
  },
  actionButton: {
    marginVertical: 8,
  },
  rawDataHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rawDataDescription: {
    color: '#666',
    marginBottom: 12,
  },
  rawDataContainer: {
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  rawDataWithLineNumbers: {
    flexDirection: 'column',
  },
  rawDataLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rawDataLineError: {
    backgroundColor: '#ffebee', // Light red background for error lines
    borderLeftWidth: 3,
    borderLeftColor: '#F44336',
    paddingLeft: 8,
  },
  lineNumber: {
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 16,
    color: '#666',
    marginRight: 12,
    minWidth: 30,
    textAlign: 'right',
    backgroundColor: '#e8e8e8',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  lineNumberError: {
    backgroundColor: '#F44336',
    color: 'white',
    fontWeight: 'bold',
  },
  rawDataText: {
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 16,
    color: '#333',
    flex: 1,
    minHeight: 16,
  },
  rawDataTextError: {
    color: '#D32F2F',
    fontWeight: 'bold',
  },
  errorIndicator: {
    marginLeft: 8,
    alignSelf: 'flex-start',
  },
  errorIndicatorText: {
    fontSize: 12,
    color: '#F44336',
  },
  lineErrorContainer: {
    backgroundColor: '#ffcdd2',
    marginLeft: 42, // Align with text content
    marginBottom: 4,
    padding: 8,
    borderRadius: 4,
    borderLeftWidth: 2,
    borderLeftColor: '#F44336',
  },
  lineErrorText: {
    fontSize: 11,
    color: '#D32F2F',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  copyButton: {
    alignSelf: 'flex-start',
  },
});
