/**
 * Debug Script for QR Bill Data Structure
 */

import { getSampleQRBill } from './src/utils/SampleData';

console.log('🔍 Debugging QR Bill Data Structure...\n');

const sampleData = getSampleQRBill('COMPLETE_BILL');
const lines = sampleData.split(/\r?\n/);

console.log('Sample QR Bill Data:');
console.log('===================');
console.log(sampleData);
console.log('\n');

console.log(`Total lines: ${lines.length}`);
console.log('Lines breakdown:');
console.log('================');
lines.forEach((line, index) => {
  console.log(`${index.toString().padStart(2, '0')}: "${line}"`);
});

console.log('\nExpected format (31+ lines):');
console.log('============================');
console.log('00: QR Type (SPC)');
console.log('01: Version (0200)');
console.log('02: Character Set (1)');
console.log('03: IBAN');
console.log('04: Creditor Address Type');
console.log('05: Creditor Name');
console.log('06: Creditor Street/Address Line 1');
console.log('07: Creditor House Number/Address Line 2');
console.log('08: Creditor Postal Code');
console.log('09: Creditor City');
console.log('10: Creditor Country');
console.log('11-17: Ultimate Creditor (7 empty fields)');
console.log('18: Amount');
console.log('19: Currency');
console.log('20: Debtor Address Type');
console.log('21: Debtor Name');
console.log('22: Debtor Street/Address Line 1');
console.log('23: Debtor House Number/Address Line 2');
console.log('24: Debtor Postal Code');
console.log('25: Debtor City');
console.log('26: Debtor Country');
console.log('27: Reference Type');
console.log('28: Reference');
console.log('29: Unstructured Message');
console.log('30: Bill Information');
