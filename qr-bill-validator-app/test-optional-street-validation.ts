/**
 * Test script for optional street validation
 */

import { QRBillValidator } from './src/services/QRBillValidator';
import { AddressType, ReferenceType } from './src/types/QRBill';

// Test QR Bill data with empty street
const testQRBillWithEmptyStreet = {
  header: {
    qrType: 'SPC',
    version: '0200',
    characterSet: '1'
  },
  creditorInformation: {
    iban: 'CH44 3199 9123 0008 8901 2'
  },
  ultimateCreditor: {
    addressType: AddressType.STRUCTURED,
    name: 'Leon Eisenhardt',
    streetOrAddressLine1: '', // Empty street - should be valid
    houseNumberOrAddressLine2: '', // Empty house number - should be valid
    postalCode: '61348',
    city: 'Bad Homburg',
    country: 'DE'
  },
  paymentAmountInformation: {
    amount: '20.00',
    currency: 'CHF'
  },
  ultimateDebtor: {
    addressType: AddressType.STRUCTURED,
    name: 'Test Debtor',
    streetOrAddressLine1: '', // Empty street - should be valid
    houseNumberOrAddressLine2: '', // Empty house number - should be valid
    postalCode: '8000',
    city: 'Zurich',
    country: 'CH'
  },
  paymentReference: {
    type: ReferenceType.QR_REFERENCE,
    reference: '000000000011075630230427275'
  },
  additionalInformation: {
    unstructuredMessage: '',
    billInformation: ''
  }
};

console.log('🧪 Testing QR Bill validation with optional street fields...');

const result = QRBillValidator.validateQRBill(testQRBillWithEmptyStreet);

console.log('\n📊 Validation Results:');
console.log('✅ Is Valid:', result.isValid);
console.log('🔍 Errors:', result.errors.length);
console.log('⚠️  Warnings:', result.warnings.length);

if (result.errors.length > 0) {
  console.log('\n❌ Errors found:');
  result.errors.forEach((error, index) => {
    console.log(`${index + 1}. ${error.field}: ${error.message}`);
  });
} else {
  console.log('\n🎉 No validation errors! Optional street fields working correctly.');
}

if (result.warnings.length > 0) {
  console.log('\n⚠️  Warnings:');
  result.warnings.forEach((warning, index) => {
    console.log(`${index + 1}. ${warning.field}: ${warning.message}`);
  });
}

console.log('\n✅ Test completed successfully!');
