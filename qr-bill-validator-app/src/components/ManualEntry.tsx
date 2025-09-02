/**
 * Manual Entry Component
 * Allows users to manually enter QR Bill data for validation
 */

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { 
  Card, 
  Text, 
  TextInput, 
  Button, 
  SegmentedButtons,
  HelperText,
  Switch,
  List
} from 'react-native-paper';
import { AddressType, ReferenceType } from '../types/QRBill';

interface ManualEntryProps {
  onValidate: (qrData: string) => void;
  onCancel: () => void;
}

export const ManualEntry: React.FC<ManualEntryProps> = ({ onValidate, onCancel }) => {
  // Form state
  const [iban, setIban] = useState('');
  const [creditorName, setCreditorName] = useState('');
  const [creditorStreet, setCreditorStreet] = useState('');
  const [creditorHouseNumber, setCreditorHouseNumber] = useState('');
  const [creditorPostalCode, setCreditorPostalCode] = useState('');
  const [creditorCity, setCreditorCity] = useState('');
  const [creditorCountry, setCreditorCountry] = useState('CH');
  const [creditorAddressType, setCreditorAddressType] = useState<AddressType>(AddressType.STRUCTURED);
  
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('CHF');
  
  const [includeDebtor, setIncludeDebtor] = useState(false);
  const [debtorName, setDebtorName] = useState('');
  const [debtorStreet, setDebtorStreet] = useState('');
  const [debtorHouseNumber, setDebtorHouseNumber] = useState('');
  const [debtorPostalCode, setDebtorPostalCode] = useState('');
  const [debtorCity, setDebtorCity] = useState('');
  const [debtorCountry, setDebtorCountry] = useState('CH');
  const [debtorAddressType, setDebtorAddressType] = useState<AddressType>(AddressType.STRUCTURED);
  
  const [referenceType, setReferenceType] = useState<ReferenceType>(ReferenceType.NON_REFERENCE);
  const [reference, setReference] = useState('');
  
  const [unstructuredMessage, setUnstructuredMessage] = useState('');
  const [billInformation, setBillInformation] = useState('');

  const generateQRCode = (): string => {
    const lines = [
      'SPC',                    // QR Type
      '0200',                   // Version
      '1',                      // Character set (UTF-8)
      iban.replace(/\s/g, ''),  // IBAN
      creditorAddressType,      // Creditor address type
      creditorName,             // Creditor name
      creditorAddressType === AddressType.STRUCTURED ? creditorStreet : creditorStreet,
      creditorAddressType === AddressType.STRUCTURED ? creditorHouseNumber : creditorHouseNumber,
      creditorAddressType === AddressType.STRUCTURED ? creditorPostalCode : '',
      creditorAddressType === AddressType.STRUCTURED ? creditorCity : '',
      creditorCountry,          // Creditor country
      '',                       // Ultimate creditor line 1 (empty)
      '',                       // Ultimate creditor line 2 (empty)
      '',                       // Ultimate creditor line 3 (empty)
      '',                       // Ultimate creditor line 4 (empty)
      '',                       // Ultimate creditor line 5 (empty)
      '',                       // Ultimate creditor line 6 (empty)
      '',                       // Ultimate creditor line 7 (empty)
      amount,                   // Amount
      currency,                 // Currency
      includeDebtor ? debtorAddressType : '',  // Debtor address type
      includeDebtor ? debtorName : '',         // Debtor name
      includeDebtor ? (debtorAddressType === AddressType.STRUCTURED ? debtorStreet : debtorStreet) : '',
      includeDebtor ? (debtorAddressType === AddressType.STRUCTURED ? debtorHouseNumber : debtorHouseNumber) : '',
      includeDebtor ? (debtorAddressType === AddressType.STRUCTURED ? debtorPostalCode : '') : '',
      includeDebtor ? (debtorAddressType === AddressType.STRUCTURED ? debtorCity : '') : '',
      includeDebtor ? debtorCountry : '',      // Debtor country
      referenceType,            // Reference type
      reference,                // Reference
      unstructuredMessage,      // Unstructured message
      billInformation,          // Bill information
    ];

    return lines.join('\n');
  };

  const handleValidate = () => {
    const qrData = generateQRCode();
    onValidate(qrData);
  };

  const isFormValid = () => {
    return iban.trim() !== '' && creditorName.trim() !== '' && currency !== '';
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            Manual QR Bill Entry
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Enter the QR bill information manually for validation
          </Text>
        </Card.Content>
      </Card>

      {/* Creditor Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Creditor Information
          </Text>
          
          <TextInput
            label="IBAN *"
            value={iban}
            onChangeText={setIban}
            mode="outlined"
            style={styles.input}
            placeholder="CH93 0076 2011 6238 5295 7"
          />
          
          <TextInput
            label="Creditor Name *"
            value={creditorName}
            onChangeText={setCreditorName}
            mode="outlined"
            style={styles.input}
            maxLength={70}
          />
          
          <Text variant="bodyMedium" style={styles.fieldLabel}>
            Address Type
          </Text>
          <SegmentedButtons
            value={creditorAddressType}
            onValueChange={(value) => setCreditorAddressType(value as AddressType)}
            buttons={[
              { value: AddressType.STRUCTURED, label: 'Structured' },
              { value: AddressType.COMBINED, label: 'Combined' },
            ]}
            style={styles.segmentedButtons}
          />
          
          <TextInput
            label={creditorAddressType === AddressType.STRUCTURED ? "Street" : "Address Line 1"}
            value={creditorStreet}
            onChangeText={setCreditorStreet}
            mode="outlined"
            style={styles.input}
            maxLength={70}
          />
          
          <TextInput
            label={creditorAddressType === AddressType.STRUCTURED ? "House Number" : "Address Line 2"}
            value={creditorHouseNumber}
            onChangeText={setCreditorHouseNumber}
            mode="outlined"
            style={styles.input}
            maxLength={70}
          />
          
          {creditorAddressType === AddressType.STRUCTURED && (
            <>
              <TextInput
                label="Postal Code"
                value={creditorPostalCode}
                onChangeText={setCreditorPostalCode}
                mode="outlined"
                style={styles.input}
                maxLength={16}
              />
              
              <TextInput
                label="City"
                value={creditorCity}
                onChangeText={setCreditorCity}
                mode="outlined"
                style={styles.input}
                maxLength={35}
              />
            </>
          )}
          
          <TextInput
            label="Country Code"
            value={creditorCountry}
            onChangeText={setCreditorCountry}
            mode="outlined"
            style={styles.input}
            maxLength={2}
            placeholder="CH"
          />
        </Card.Content>
      </Card>

      {/* Payment Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Payment Information
          </Text>
          
          <TextInput
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            mode="outlined"
            style={styles.input}
            keyboardType="numeric"
            placeholder="100.00"
          />
          <HelperText type="info">
            Leave empty for open amount
          </HelperText>
          
          <Text variant="bodyMedium" style={styles.fieldLabel}>
            Currency *
          </Text>
          <SegmentedButtons
            value={currency}
            onValueChange={setCurrency}
            buttons={[
              { value: 'CHF', label: 'CHF' },
              { value: 'EUR', label: 'EUR' },
            ]}
            style={styles.segmentedButtons}
          />
        </Card.Content>
      </Card>

      {/* Reference Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Payment Reference
          </Text>
          
          <Text variant="bodyMedium" style={styles.fieldLabel}>
            Reference Type
          </Text>
          <SegmentedButtons
            value={referenceType}
            onValueChange={(value) => setReferenceType(value as ReferenceType)}
            buttons={[
              { value: ReferenceType.NON_REFERENCE, label: 'None' },
              { value: ReferenceType.QR_REFERENCE, label: 'QR Ref' },
              { value: ReferenceType.CREDITOR_REFERENCE, label: 'ISO Ref' },
            ]}
            style={styles.segmentedButtons}
          />
          
          {referenceType !== ReferenceType.NON_REFERENCE && (
            <TextInput
              label={referenceType === ReferenceType.QR_REFERENCE ? "QR Reference (27 digits)" : "Creditor Reference"}
              value={reference}
              onChangeText={setReference}
              mode="outlined"
              style={styles.input}
              maxLength={referenceType === ReferenceType.QR_REFERENCE ? 27 : 25}
            />
          )}
        </Card.Content>
      </Card>

      {/* Debtor Information (Optional) */}
      <Card style={styles.card}>
        <Card.Content>
          <List.Item
            title="Include Debtor Information"
            right={() => (
              <Switch
                value={includeDebtor}
                onValueChange={setIncludeDebtor}
              />
            )}
          />
          
          {includeDebtor && (
            <>
              <TextInput
                label="Debtor Name"
                value={debtorName}
                onChangeText={setDebtorName}
                mode="outlined"
                style={styles.input}
                maxLength={70}
              />
              
              <Text variant="bodyMedium" style={styles.fieldLabel}>
                Address Type
              </Text>
              <SegmentedButtons
                value={debtorAddressType}
                onValueChange={(value) => setDebtorAddressType(value as AddressType)}
                buttons={[
                  { value: AddressType.STRUCTURED, label: 'Structured' },
                  { value: AddressType.COMBINED, label: 'Combined' },
                ]}
                style={styles.segmentedButtons}
              />
              
              <TextInput
                label={debtorAddressType === AddressType.STRUCTURED ? "Street" : "Address Line 1"}
                value={debtorStreet}
                onChangeText={setDebtorStreet}
                mode="outlined"
                style={styles.input}
                maxLength={70}
              />
              
              <TextInput
                label={debtorAddressType === AddressType.STRUCTURED ? "House Number" : "Address Line 2"}
                value={debtorHouseNumber}
                onChangeText={setDebtorHouseNumber}
                mode="outlined"
                style={styles.input}
                maxLength={70}
              />
              
              {debtorAddressType === AddressType.STRUCTURED && (
                <>
                  <TextInput
                    label="Postal Code"
                    value={debtorPostalCode}
                    onChangeText={setDebtorPostalCode}
                    mode="outlined"
                    style={styles.input}
                    maxLength={16}
                  />
                  
                  <TextInput
                    label="City"
                    value={debtorCity}
                    onChangeText={setDebtorCity}
                    mode="outlined"
                    style={styles.input}
                    maxLength={35}
                  />
                </>
              )}
              
              <TextInput
                label="Country Code"
                value={debtorCountry}
                onChangeText={setDebtorCountry}
                mode="outlined"
                style={styles.input}
                maxLength={2}
                placeholder="CH"
              />
            </>
          )}
        </Card.Content>
      </Card>

      {/* Additional Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Additional Information
          </Text>
          
          <TextInput
            label="Unstructured Message"
            value={unstructuredMessage}
            onChangeText={setUnstructuredMessage}
            mode="outlined"
            style={styles.input}
            multiline
            maxLength={140}
          />
          
          <TextInput
            label="Bill Information"
            value={billInformation}
            onChangeText={setBillInformation}
            mode="outlined"
            style={styles.input}
            multiline
            maxLength={140}
          />
        </Card.Content>
      </Card>

      {/* Action Buttons */}
      <Card style={styles.card}>
        <Card.Content>
          <Button 
            mode="contained" 
            onPress={handleValidate}
            disabled={!isFormValid()}
            style={styles.actionButton}
            icon="check"
          >
            Validate QR Bill
          </Button>
          <Button 
            mode="outlined" 
            onPress={onCancel} 
            style={styles.actionButton}
            icon="arrow-left"
          >
            Back to Scanner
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
  title: {
    marginBottom: 8,
  },
  subtitle: {
    color: '#666',
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 8,
  },
  fieldLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  actionButton: {
    marginVertical: 8,
  },
});
