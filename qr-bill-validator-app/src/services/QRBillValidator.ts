/**
 * QR Bill Validator Service
 * Validates Swiss QR Bills according to SIX Group specifications
 */

import { ValidationResult, ValidationError, QRBillData, AddressType, ReferenceType } from '../types/QRBill';
import * as IBAN from 'iban';

export class QRBillValidator {
  
  /**
   * Validates a parsed QR Bill against all SIX requirements
   */
  static validateQRBill(qrBillData: QRBillData, rawQRData?: string): ValidationResult {
    const errors: ValidationError[] = [];
    
    // Validate header
    this.validateHeader(qrBillData.header, errors);
    
    // Validate creditor information
    this.validateCreditorInformation(qrBillData.creditorInformation, errors);
    
    // Validate ultimate creditor
    if (qrBillData.ultimateCreditor) {
      this.validateUltimateCreditor(qrBillData.ultimateCreditor, errors);
    }
    
    // Validate payment amount information
    this.validatePaymentAmountInformation(qrBillData.paymentAmountInformation, errors);
    
    // Validate ultimate debtor
    if (qrBillData.ultimateDebtor) {
      this.validateUltimateDebtor(qrBillData.ultimateDebtor, errors);
    }
    
    // Validate payment reference
    this.validatePaymentReference(qrBillData.paymentReference, errors);
    
    // Validate additional information
    if (qrBillData.additionalInformation) {
      this.validateAdditionalInformation(qrBillData.additionalInformation, errors);
    }

    return {
      isValid: errors.filter(e => e.severity === 'error').length === 0,
      errors,
      warnings: errors.filter(e => e.severity === 'warning'),
      parsedData: qrBillData,
      rawQRData: rawQRData
    };
  }

  /**
   * Validates QR Bill header
   */
  private static validateHeader(header: any, errors: ValidationError[]): void {
    // QR Type must be "SPC"
    if (header.qrType !== 'SPC') {
      errors.push({
        field: 'header.qrType',
        code: 'INVALID_QR_TYPE',
        message: 'QR Type must be "SPC"',
        severity: 'error'
      });
    }

    // Version must be "0200"
    if (header.version !== '0200') {
      errors.push({
        field: 'header.version',
        code: 'INVALID_VERSION',
        message: 'Version must be "0200"',
        severity: 'error'
      });
    }

    // Character set must be "1" (UTF-8)
    if (header.characterSet !== '1') {
      errors.push({
        field: 'header.characterSet',
        code: 'INVALID_CHARACTER_SET',
        message: 'Character set must be "1" (UTF-8)',
        severity: 'error'
      });
    }
  }

  /**
   * Validates creditor information (IBAN)
   */
  private static validateCreditorInformation(creditorInfo: any, errors: ValidationError[]): void {
    if (!creditorInfo.iban) {
      errors.push({
        field: 'creditorInformation.iban',
        code: 'MISSING_IBAN',
        message: 'IBAN is required',
        severity: 'error'
      });
      return;
    }

    // Remove spaces and convert to uppercase
    const cleanIban = creditorInfo.iban.replace(/\s/g, '').toUpperCase();
    
    // Validate IBAN format
    if (!IBAN.isValid(cleanIban)) {
      errors.push({
        field: 'creditorInformation.iban',
        code: 'INVALID_IBAN',
        message: 'Invalid IBAN format',
        severity: 'error'
      });
      return;
    }

    // Check if it's a Swiss or Liechtenstein IBAN
    if (!cleanIban.startsWith('CH') && !cleanIban.startsWith('LI')) {
      errors.push({
        field: 'creditorInformation.iban',
        code: 'INVALID_IBAN_COUNTRY',
        message: 'IBAN must be from Switzerland (CH) or Liechtenstein (LI)',
        severity: 'error'
      });
    }
  }

  /**
   * Validates ultimate creditor information
   */
  private static validateUltimateCreditor(creditor: any, errors: ValidationError[]): void {
    // Name is required
    if (!creditor.name || creditor.name.trim().length === 0) {
      errors.push({
        field: 'ultimateCreditor.name',
        code: 'MISSING_CREDITOR_NAME',
        message: 'Creditor name is required',
        severity: 'error'
      });
    } else if (creditor.name.length > 70) {
      errors.push({
        field: 'ultimateCreditor.name',
        code: 'CREDITOR_NAME_TOO_LONG',
        message: 'Creditor name must not exceed 70 characters',
        severity: 'error'
      });
    }

    // Country is required
    if (!creditor.country || creditor.country.length !== 2) {
      errors.push({
        field: 'ultimateCreditor.country',
        code: 'INVALID_CREDITOR_COUNTRY',
        message: 'Country must be a valid 2-letter ISO country code',
        severity: 'error'
      });
    }

    // Validate address based on type
    this.validateAddress(creditor, 'ultimateCreditor', errors);
  }

  /**
   * Validates payment amount information
   */
  private static validatePaymentAmountInformation(paymentInfo: any, errors: ValidationError[]): void {
    // Currency must be CHF or EUR
    if (!paymentInfo.currency || (paymentInfo.currency !== 'CHF' && paymentInfo.currency !== 'EUR')) {
      errors.push({
        field: 'paymentAmountInformation.currency',
        code: 'INVALID_CURRENCY',
        message: 'Currency must be CHF or EUR',
        severity: 'error'
      });
    }

    // Validate amount if present
    if (paymentInfo.amount) {
      const amount = parseFloat(paymentInfo.amount);
      if (isNaN(amount)) {
        errors.push({
          field: 'paymentAmountInformation.amount',
          code: 'INVALID_AMOUNT_FORMAT',
          message: 'Amount must be a valid number',
          severity: 'error'
        });
      } else if (amount < 0.01) {
        errors.push({
          field: 'paymentAmountInformation.amount',
          code: 'AMOUNT_TOO_SMALL',
          message: 'Amount must be at least 0.01',
          severity: 'error'
        });
      } else if (amount > 999999999.99) {
        errors.push({
          field: 'paymentAmountInformation.amount',
          code: 'AMOUNT_TOO_LARGE',
          message: 'Amount must not exceed 999,999,999.99',
          severity: 'error'
        });
      }
    }
  }

  /**
   * Validates ultimate debtor information
   */
  private static validateUltimateDebtor(debtor: any, errors: ValidationError[]): void {
    // Name is required if debtor is specified
    if (!debtor.name || debtor.name.trim().length === 0) {
      errors.push({
        field: 'ultimateDebtor.name',
        code: 'MISSING_DEBTOR_NAME',
        message: 'Debtor name is required when debtor information is provided',
        severity: 'error'
      });
    } else if (debtor.name.length > 70) {
      errors.push({
        field: 'ultimateDebtor.name',
        code: 'DEBTOR_NAME_TOO_LONG',
        message: 'Debtor name must not exceed 70 characters',
        severity: 'error'
      });
    }

    // Country is required
    if (!debtor.country || debtor.country.length !== 2) {
      errors.push({
        field: 'ultimateDebtor.country',
        code: 'INVALID_DEBTOR_COUNTRY',
        message: 'Country must be a valid 2-letter ISO country code',
        severity: 'error'
      });
    }

    // Validate address based on type
    this.validateAddress(debtor, 'ultimateDebtor', errors);
  }

  /**
   * Validates payment reference
   */
  private static validatePaymentReference(reference: any, errors: ValidationError[]): void {
    if (!reference.type || !Object.values(ReferenceType).includes(reference.type)) {
      errors.push({
        field: 'paymentReference.type',
        code: 'INVALID_REFERENCE_TYPE',
        message: 'Reference type must be QRR, SCOR, or NON',
        severity: 'error'
      });
      return;
    }

    if (reference.type === ReferenceType.QR_REFERENCE) {
      this.validateQRReference(reference.reference, errors);
    } else if (reference.type === ReferenceType.CREDITOR_REFERENCE) {
      this.validateCreditorReference(reference.reference, errors);
    } else if (reference.type === ReferenceType.NON_REFERENCE) {
      if (reference.reference && reference.reference.trim().length > 0) {
        errors.push({
          field: 'paymentReference.reference',
          code: 'UNEXPECTED_REFERENCE',
          message: 'Reference must be empty for NON reference type',
          severity: 'error'
        });
      }
    }
  }

  /**
   * Validates QR reference (27 digits with check digits)
   */
  private static validateQRReference(reference: string, errors: ValidationError[]): void {
    if (!reference) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'MISSING_QR_REFERENCE',
        message: 'QR reference is required for QRR type',
        severity: 'error'
      });
      return;
    }

    // Remove spaces and check length
    const cleanRef = reference.replace(/\s/g, '');
    if (cleanRef.length !== 27) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'INVALID_QR_REFERENCE_LENGTH',
        message: 'QR reference must be exactly 27 digits',
        severity: 'error'
      });
      return;
    }

    // Check if all characters are digits
    if (!/^\d+$/.test(cleanRef)) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'INVALID_QR_REFERENCE_FORMAT',
        message: 'QR reference must contain only digits',
        severity: 'error'
      });
      return;
    }

    // Validate check digits (mod 10 algorithm)
    if (!this.validateMod10CheckDigits(cleanRef)) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'INVALID_QR_REFERENCE_CHECKSUM',
        message: 'QR reference check digits are invalid',
        severity: 'error'
      });
    }
  }

  /**
   * Validates creditor reference (ISO 11649)
   */
  private static validateCreditorReference(reference: string, errors: ValidationError[]): void {
    if (!reference) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'MISSING_CREDITOR_REFERENCE',
        message: 'Creditor reference is required for SCOR type',
        severity: 'error'
      });
      return;
    }

    // Basic length check (4 to 25 characters)
    if (reference.length < 4 || reference.length > 25) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'INVALID_CREDITOR_REFERENCE_LENGTH',
        message: 'Creditor reference must be between 4 and 25 characters',
        severity: 'error'
      });
    }

    // Should start with "RF" followed by 2 check digits
    if (!reference.startsWith('RF') || reference.length < 4) {
      errors.push({
        field: 'paymentReference.reference',
        code: 'INVALID_CREDITOR_REFERENCE_FORMAT',
        message: 'Creditor reference must start with "RF" followed by check digits',
        severity: 'error'
      });
    }
  }

  /**
   * Validates additional information fields
   */
  private static validateAdditionalInformation(additionalInfo: any, errors: ValidationError[]): void {
    if (additionalInfo.unstructuredMessage && additionalInfo.unstructuredMessage.length > 140) {
      errors.push({
        field: 'additionalInformation.unstructuredMessage',
        code: 'UNSTRUCTURED_MESSAGE_TOO_LONG',
        message: 'Unstructured message must not exceed 140 characters',
        severity: 'error'
      });
    }

    if (additionalInfo.billInformation && additionalInfo.billInformation.length > 140) {
      errors.push({
        field: 'additionalInformation.billInformation',
        code: 'BILL_INFORMATION_TOO_LONG',
        message: 'Bill information must not exceed 140 characters',
        severity: 'error'
      });
    }
  }

  /**
   * Validates address information based on address type
   */
  private static validateAddress(addressInfo: any, fieldPrefix: string, errors: ValidationError[]): void {
    if (addressInfo.addressType === AddressType.STRUCTURED) {
      // Structured address validation
      // Street is optional - only validate if present
      if (addressInfo.streetOrAddressLine1 && addressInfo.streetOrAddressLine1.length > 70) {
        errors.push({
          field: `${fieldPrefix}.streetOrAddressLine1`,
          code: 'INVALID_STREET',
          message: 'Street must not exceed 70 characters',
          severity: 'error'
        });
      }

      // House number is optional - only validate if present
      if (addressInfo.houseNumberOrAddressLine2 && addressInfo.houseNumberOrAddressLine2.length > 16) {
        errors.push({
          field: `${fieldPrefix}.houseNumberOrAddressLine2`,
          code: 'INVALID_HOUSE_NUMBER',
          message: 'House number must not exceed 16 characters',
          severity: 'error'
        });
      }

      if (!addressInfo.postalCode || addressInfo.postalCode.length > 16) {
        errors.push({
          field: `${fieldPrefix}.postalCode`,
          code: 'INVALID_POSTAL_CODE',
          message: 'Postal code is required and must not exceed 16 characters for structured address',
          severity: 'error'
        });
      }

      if (!addressInfo.city || addressInfo.city.length > 35) {
        errors.push({
          field: `${fieldPrefix}.city`,
          code: 'INVALID_CITY',
          message: 'City is required and must not exceed 35 characters for structured address',
          severity: 'error'
        });
      }
    } else if (addressInfo.addressType === AddressType.COMBINED) {
      // Combined address validation
      if (!addressInfo.streetOrAddressLine1 || addressInfo.streetOrAddressLine1.length > 70) {
        errors.push({
          field: `${fieldPrefix}.streetOrAddressLine1`,
          code: 'INVALID_ADDRESS_LINE1',
          message: 'Address line 1 is required and must not exceed 70 characters for combined address',
          severity: 'error'
        });
      }

      if (!addressInfo.houseNumberOrAddressLine2 || addressInfo.houseNumberOrAddressLine2.length > 70) {
        errors.push({
          field: `${fieldPrefix}.houseNumberOrAddressLine2`,
          code: 'INVALID_ADDRESS_LINE2',
          message: 'Address line 2 is required and must not exceed 70 characters for combined address',
          severity: 'error'
        });
      }
    }
  }

  /**
   * Validates MOD 10 check digits for QR reference
   */
  private static validateMod10CheckDigits(reference: string): boolean {
    const digits = reference.split('').map(Number);
    let sum = 0;
    let table = [0, 9, 4, 6, 8, 2, 7, 1, 3, 5];

    for (let i = 0; i < digits.length - 1; i++) {
      sum = table[(sum + digits[i]) % 10];
    }

    const checkDigit = (10 - sum) % 10;
    return checkDigit === digits[digits.length - 1];
  }
}
