/**
 * Sample QR Bill Data
 * Contains valid Swiss QR bill examples for testing
 */

export const SAMPLE_QR_BILLS = {
  // Valid QR bill with all fields (31+ fields required)
  COMPLETE_BILL: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







123.45
CHF
S
Pia-Maria Rutschmann-Schnyder
Grosse Marktgasse
28
9400
Rorschach
CH
NON

Unstructured message: Please pay your invoice 2023001.
Bill information: /INV/2023/001`,

  // Minimal valid QR bill (31 fields minimum)
  MINIMAL_BILL: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







CHF
NON


`,

  // QR bill with amount
  BILL_WITH_AMOUNT: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







123.45
CHF
NON


`,

  // QR bill with QR reference
  QR_REFERENCE_BILL: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







123.45
CHF
QRR
210000000003139471430009017

`,

  // QR bill with debtor information
  BILL_WITH_DEBTOR: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







123.45
CHF
S
Pia-Maria Rutschmann-Schnyder
Grosse Marktgasse
28
9400
Rorschach
CH
NON


`,

  // Invalid QR bill examples for testing validation
  INVALID_BILLS: {
    WRONG_HEADER: `INVALID
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







CHF
NON


`,

    INVALID_IBAN: `SPC
0200
1
INVALID_IBAN
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







CHF
NON


`,

    MISSING_CREDITOR_NAME: `SPC
0200
1
CH4431999123000889012
S

Via Casa Postale
7742
6900
Lugano
CH







CHF
NON


`,

    INVALID_CURRENCY: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







USD
NON


`,

    INVALID_AMOUNT: `SPC
0200
1
CH4431999123000889012
S
Robert Schneider AG
Via Casa Postale
7742
6900
Lugano
CH







-100.00
CHF
NON


`,
  }
};

/**
 * Gets a sample QR bill for testing purposes
 */
export const getSampleQRBill = (type: 'COMPLETE_BILL' | 'MINIMAL_BILL' | 'BILL_WITH_AMOUNT' | 'QR_REFERENCE_BILL' | 'BILL_WITH_DEBTOR' = 'COMPLETE_BILL'): string => {
  return SAMPLE_QR_BILLS[type] as string;
};

/**
 * Gets an invalid QR bill for testing validation
 */
export const getInvalidQRBill = (type: keyof typeof SAMPLE_QR_BILLS.INVALID_BILLS): string => {
  return SAMPLE_QR_BILLS.INVALID_BILLS[type];
};
