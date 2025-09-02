/**
 * QR Bill Field Mapping Service
 * Maps validation field names to QR code line numbers for error highlighting
 */

export interface FieldLineMapping {
  field: string;
  lineNumber: number;
  description: string;
}

export class QRBillFieldMapper {
  /**
   * Maps validation field names to QR code line numbers
   * Based on Swiss QR bill specification structure
   */
  static getFieldLineMapping(): Map<string, FieldLineMapping> {
    const mapping = new Map<string, FieldLineMapping>();

    // Header fields (lines 1-3)
    mapping.set('header.qrType', { field: 'header.qrType', lineNumber: 1, description: 'QR Type' });
    mapping.set('header.version', { field: 'header.version', lineNumber: 2, description: 'Version' });
    mapping.set('header.characterSet', { field: 'header.characterSet', lineNumber: 3, description: 'Character Set' });

    // Creditor information (line 4)
    mapping.set('creditorInformation.iban', { field: 'creditorInformation.iban', lineNumber: 4, description: 'IBAN' });

    // Ultimate Creditor (lines 5-11)
    mapping.set('ultimateCreditor.addressType', { field: 'ultimateCreditor.addressType', lineNumber: 5, description: 'Creditor Address Type' });
    mapping.set('ultimateCreditor.name', { field: 'ultimateCreditor.name', lineNumber: 6, description: 'Creditor Name' });
    mapping.set('ultimateCreditor.streetOrAddressLine1', { field: 'ultimateCreditor.streetOrAddressLine1', lineNumber: 7, description: 'Creditor Street/Address Line 1' });
    mapping.set('ultimateCreditor.houseNumberOrAddressLine2', { field: 'ultimateCreditor.houseNumberOrAddressLine2', lineNumber: 8, description: 'Creditor House Number/Address Line 2' });
    mapping.set('ultimateCreditor.postalCode', { field: 'ultimateCreditor.postalCode', lineNumber: 9, description: 'Creditor Postal Code' });
    mapping.set('ultimateCreditor.city', { field: 'ultimateCreditor.city', lineNumber: 10, description: 'Creditor City' });
    mapping.set('ultimateCreditor.country', { field: 'ultimateCreditor.country', lineNumber: 11, description: 'Creditor Country' });

    // Ultimate Creditor (empty fields, lines 12-18)
    // These are typically empty in Swiss QR bills

    // Payment Amount Information (lines 19-20)
    mapping.set('paymentAmountInformation.amount', { field: 'paymentAmountInformation.amount', lineNumber: 19, description: 'Amount' });
    mapping.set('paymentAmountInformation.currency', { field: 'paymentAmountInformation.currency', lineNumber: 20, description: 'Currency' });

    // Ultimate Debtor (lines 21-27)
    mapping.set('ultimateDebtor.addressType', { field: 'ultimateDebtor.addressType', lineNumber: 21, description: 'Debtor Address Type' });
    mapping.set('ultimateDebtor.name', { field: 'ultimateDebtor.name', lineNumber: 22, description: 'Debtor Name' });
    mapping.set('ultimateDebtor.streetOrAddressLine1', { field: 'ultimateDebtor.streetOrAddressLine1', lineNumber: 23, description: 'Debtor Street/Address Line 1' });
    mapping.set('ultimateDebtor.houseNumberOrAddressLine2', { field: 'ultimateDebtor.houseNumberOrAddressLine2', lineNumber: 24, description: 'Debtor House Number/Address Line 2' });
    mapping.set('ultimateDebtor.postalCode', { field: 'ultimateDebtor.postalCode', lineNumber: 25, description: 'Debtor Postal Code' });
    mapping.set('ultimateDebtor.city', { field: 'ultimateDebtor.city', lineNumber: 26, description: 'Debtor City' });
    mapping.set('ultimateDebtor.country', { field: 'ultimateDebtor.country', lineNumber: 27, description: 'Debtor Country' });

    // Payment Reference (lines 28-29)
    mapping.set('paymentReference.type', { field: 'paymentReference.type', lineNumber: 28, description: 'Reference Type' });
    mapping.set('paymentReference.reference', { field: 'paymentReference.reference', lineNumber: 29, description: 'Reference' });

    // Additional Information (lines 30-31)
    mapping.set('additionalInformation.unstructuredMessage', { field: 'additionalInformation.unstructuredMessage', lineNumber: 30, description: 'Unstructured Message' });
    mapping.set('additionalInformation.billInformation', { field: 'additionalInformation.billInformation', lineNumber: 31, description: 'Bill Information' });

    // Alternative Procedure (line 32+)
    mapping.set('alternativeProcedure', { field: 'alternativeProcedure', lineNumber: 32, description: 'Alternative Procedure' });

    return mapping;
  }

  /**
   * Get line number for a validation field
   * @param fieldName - The field name from validation error
   * @returns Line number (1-based) or null if not found
   */
  static getLineNumberForField(fieldName: string): number | null {
    const mapping = this.getFieldLineMapping();
    const fieldMapping = mapping.get(fieldName);
    return fieldMapping ? fieldMapping.lineNumber : null;
  }

  /**
   * Get all error line numbers from validation errors
   * @param errors - Array of validation errors
   * @returns Set of line numbers that have errors
   */
  static getErrorLineNumbers(errors: Array<{ field: string }>): Set<number> {
    const errorLines = new Set<number>();
    
    errors.forEach(error => {
      const lineNumber = this.getLineNumberForField(error.field);
      if (lineNumber) {
        errorLines.add(lineNumber);
      }
    });

    return errorLines;
  }

  /**
   * Get error details for a specific line
   * @param lineNumber - Line number (1-based)
   * @param errors - Array of validation errors
   * @returns Array of errors for this line
   */
  static getErrorsForLine(lineNumber: number, errors: Array<{ field: string; message: string }>): Array<{ field: string; message: string }> {
    const mapping = this.getFieldLineMapping();
    const lineErrors: Array<{ field: string; message: string }> = [];

    errors.forEach(error => {
      const errorLineNumber = this.getLineNumberForField(error.field);
      if (errorLineNumber === lineNumber) {
        lineErrors.push(error);
      }
    });

    return lineErrors;
  }
}

export default QRBillFieldMapper;
