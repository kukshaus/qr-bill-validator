/**
 * Test Script for QR Bill Validation
 * Run this to test the validation logic without the full app
 */

import { QRBillParser } from './src/services/QRBillParser';
import { QRBillValidator } from './src/services/QRBillValidator';
import { getSampleQRBill, getInvalidQRBill } from './src/utils/SampleData';

console.log('🧪 Testing QR Bill Validator...\n');

// Test 1: Valid complete QR bill
console.log('Test 1: Valid Complete QR Bill');
console.log('================================');
const validQRData = getSampleQRBill('COMPLETE_BILL');
const parsedValid = QRBillParser.parseQRCode(validQRData);

if (parsedValid) {
  console.log('Parsed data:', JSON.stringify(parsedValid, null, 2));
  const validationResult = QRBillValidator.validateQRBill(parsedValid, validQRData);
  console.log('✅ Parsing successful');
  console.log(`${validationResult.isValid ? '✅' : '❌'} Validation result: ${validationResult.isValid ? 'VALID' : 'INVALID'}`);
  if (!validationResult.isValid) {
    console.log('❌ Errors found:', validationResult.errors);
  }
} else {
  console.log('❌ Parsing failed');
}

console.log('\n');

// Test 2: Invalid QR bill (wrong header)
console.log('Test 2: Invalid QR Bill (Wrong Header)');
console.log('======================================');
const invalidQRData = getInvalidQRBill('WRONG_HEADER');
const parsedInvalid = QRBillParser.parseQRCode(invalidQRData);

if (parsedInvalid) {
  const invalidValidationResult = QRBillValidator.validateQRBill(parsedInvalid, invalidQRData);
  console.log('✅ Parsing successful');
  console.log(`${invalidValidationResult.isValid ? '✅' : '❌'} Validation result: ${invalidValidationResult.isValid ? 'VALID' : 'INVALID'}`);
  if (!invalidValidationResult.isValid) {
    console.log('Expected errors found:', invalidValidationResult.errors.length);
  }
} else {
  console.log('❌ Parsing failed');
}

console.log('\n');

// Test 3: Minimal valid QR bill
console.log('Test 3: Minimal Valid QR Bill');
console.log('==============================');
const minimalQRData = getSampleQRBill('MINIMAL_BILL');
const parsedMinimal = QRBillParser.parseQRCode(minimalQRData);

if (parsedMinimal) {
  const minimalValidationResult = QRBillValidator.validateQRBill(parsedMinimal, minimalQRData);
  console.log('✅ Parsing successful');
  console.log(`✅ Validation result: ${minimalValidationResult.isValid ? 'VALID' : 'INVALID'}`);
  if (!minimalValidationResult.isValid) {
    console.log('❌ Errors found:', minimalValidationResult.errors);
  }
} else {
  console.log('❌ Parsing failed');
}

console.log('\n🎉 All tests completed!');
