/**
 * QR Bill Parser Service
 * Parses Swiss QR Code data according to SIX specifications
 */

import { QRBillData, QRBillHeader, CreditorInformation, UltimateCreditor, PaymentAmountInformation, UltimateDebtor, PaymentReference, AdditionalInformation, AlternativeProcedure, AddressType, ReferenceType } from '../types/QRBill';

export class QRBillParser {
  /**
   * Parses a Swiss QR Code string into structured QR Bill data
   */
  static parseQRCode(qrCodeData: string): QRBillData | null {
    try {
      // Split the QR code data by line breaks (CR+LF or LF)
      const lines = qrCodeData.split(/\r?\n/);
      
      console.log('QR Code parsing - Total lines:', lines.length);
      console.log('QR Code data preview:', lines.slice(0, 5));
      
      // Swiss QR bill must have at least 31 fields, but additional information fields can be empty
      if (lines.length < 30) {
        throw new Error('Invalid QR code: insufficient data fields');
      }

      let index = 0;

      // Parse header (3 fields)
      const header: QRBillHeader = {
        qrType: lines[index++],
        version: lines[index++],
        characterSet: lines[index++]
      };

      // Parse creditor information (1 field)
      const creditorInformation: CreditorInformation = {
        iban: lines[index++]
      };

      // Parse creditor (7 fields)
      const creditorAddressType = lines[index++] as AddressType;
      const ultimateCreditor: UltimateCreditor = {
        addressType: creditorAddressType,
        name: lines[index++],
        streetOrAddressLine1: lines[index++] || undefined,
        houseNumberOrAddressLine2: lines[index++] || undefined,
        postalCode: lines[index++] || undefined,
        city: lines[index++] || undefined,
        country: lines[index++]
      };

      // Skip Ultimate Creditor fields (7 empty fields: 11-17)
      for (let i = 0; i < 7; i++) {
        index++; // Skip the 7 ultimate creditor fields
      }

      // Parse payment amount information (2 fields: 18-19)
      const paymentAmountInformation: PaymentAmountInformation = {
        amount: lines[index++] || undefined,  // Line 18
        currency: lines[index++]              // Line 19
      };

      // Parse ultimate debtor (7 fields)
      const debtorAddressType = lines[index++] as AddressType;
      let ultimateDebtor: UltimateDebtor | undefined;
      
      const debtorName = lines[index++];
      if (debtorName) {
        ultimateDebtor = {
          addressType: debtorAddressType,
          name: debtorName,
          streetOrAddressLine1: lines[index++] || undefined,
          houseNumberOrAddressLine2: lines[index++] || undefined,
          postalCode: lines[index++] || undefined,
          city: lines[index++] || undefined,
          country: lines[index++]
        };
      } else {
        // Skip the empty debtor fields
        index += 6;
      }

      // Parse payment reference (2 fields)
      const referenceType = lines[index++] as ReferenceType;
      const paymentReference: PaymentReference = {
        type: referenceType,
        reference: lines[index++] || undefined
      };

      // Parse additional information (2 fields)
      const unstructuredMessage = lines[index] || '';
      index++;
      const billInformation = lines[index] || '';
      index++;
      
      let additionalInformation: AdditionalInformation | undefined;
      if (unstructuredMessage || billInformation) {
        additionalInformation = {
          unstructuredMessage: unstructuredMessage || undefined,
          billInformation: billInformation || undefined
        };
      }

      // Parse alternative procedure parameters (variable number of fields)
      const alternativeProcedure: AlternativeProcedure[] = [];
      for (let i = index; i < lines.length; i++) {
        const procedure = lines[i];
        if (procedure && procedure.trim()) {
          alternativeProcedure.push({ procedure });
        }
      }

      return {
        header,
        creditorInformation,
        creditorInformationFormatted: this.formatCreditorInformation(creditorInformation),
        ultimateCreditor,
        paymentAmountInformation,
        ultimateDebtor,
        paymentReference,
        additionalInformation: additionalInformation?.unstructuredMessage || additionalInformation?.billInformation ? additionalInformation : undefined,
        alternativeProcedure: alternativeProcedure.length > 0 ? alternativeProcedure : undefined
      };
    } catch (error) {
      console.error('Error parsing QR code:', error);
      return null;
    }
  }

  /**
   * Formats creditor information for display
   */
  private static formatCreditorInformation(creditorInfo: CreditorInformation): string {
    return creditorInfo.iban;
  }
}
