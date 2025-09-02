/**
 * TypeScript interfaces for Swiss QR Bill structure
 * Based on SIX Group specifications and ISO 20022 standard
 */

export interface QRBillData {
  header: QRBillHeader;
  creditorInformation: CreditorInformation;
  creditorInformationFormatted: string;
  ultimateCreditor?: UltimateCreditor;
  paymentAmountInformation: PaymentAmountInformation;
  ultimateDebtor?: UltimateDebtor;
  paymentReference: PaymentReference;
  additionalInformation?: AdditionalInformation;
  alternativeProcedure?: AlternativeProcedure[];
}

export interface QRBillHeader {
  qrType: string; // Should be "SPC"
  version: string; // Should be "0200"
  characterSet: string; // Should be "1" (UTF-8)
}

export interface CreditorInformation {
  iban: string;
}

export interface UltimateCreditor {
  addressType: AddressType;
  name: string;
  streetOrAddressLine1?: string;
  houseNumberOrAddressLine2?: string;
  postalCode?: string;
  city?: string;
  country: string;
}

export interface PaymentAmountInformation {
  amount?: string;
  currency: string; // Should be "CHF" or "EUR"
}

export interface UltimateDebtor {
  addressType: AddressType;
  name: string;
  streetOrAddressLine1?: string;
  houseNumberOrAddressLine2?: string;
  postalCode?: string;
  city?: string;
  country: string;
}

export interface PaymentReference {
  type: ReferenceType;
  reference?: string;
}

export interface AdditionalInformation {
  unstructuredMessage?: string;
  billInformation?: string;
}

export interface AlternativeProcedure {
  procedure: string;
}

export enum AddressType {
  STRUCTURED = "S",
  COMBINED = "K"
}

export enum ReferenceType {
  QR_REFERENCE = "QRR",
  CREDITOR_REFERENCE = "SCOR",
  NON_REFERENCE = "NON"
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  parsedData?: QRBillData;
  rawQRData?: string; // Add raw QR data
}

export interface ValidationError {
  field: string;
  code: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationWarning {
  field: string;
  code: string;
  message: string;
}

export interface QRCodeScanResult {
  type: 'success' | 'error';
  data?: string;
  error?: string;
}
