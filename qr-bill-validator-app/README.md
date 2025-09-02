# QR Bill Validator Mobile App

A lightweight, modern mobile app for iOS and Android that allows users to scan, upload, or enter Swiss QR bills and validates them according to the official SIX requirements.

## Features

- **QR Code Scanning**: Use device camera to scan Swiss QR bills
- **Image Upload**: Upload QR bill images from photo library (foundation ready)
- **Complete Validation**: Validates against all SIX Group requirements
- **Privacy First**: No data storage, fully offline operation
- **Real-time Results**: Instant validation with detailed feedback
- **Raw QR Data Access**: View original scanned QR code content with line numbers
- **v2.3 Ready**: Fully compliant with the upcoming Swiss QR-bill v2.3 specifications

## 🚀 Swiss QR-bill v2.3 Compliance

This app is specifically designed to validate Swiss QR bills according to the **v2.3 specifications** that are going live in **2025**. The validator includes:

- **Enhanced field validation** according to the latest SIX Group requirements
- **Updated IBAN validation** for Swiss and Liechtenstein accounts
- **Improved reference number validation** for QR and creditor references
- **Comprehensive error reporting** to ensure full compliance with v2.3 standards

The app is ready for the v2.3 implementation and will help users validate their QR bills against the new standards before and after the official go-live date.

## Tech Stack

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and build tools
- **TypeScript**: Type-safe development
- **React Native Paper**: Material Design UI components
- **Expo Camera**: QR code scanning functionality
- **IBAN Library**: IBAN validation

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS testing) or Android emulator

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd qr-bill-validator-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on iOS:
```bash
npm run ios
```

5. Run on Android:
```bash
npm run android
```

### Development Setup

For iOS development and testing:
1. Make sure you have Xcode installed
2. Open iOS Simulator
3. Run `npm run ios` to start the app

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── QRScanner.tsx   # Camera-based QR code scanner
│   ├── ValidationResults.tsx  # Validation results display
│   └── ImageQRScanner.tsx # Image upload QR scanner
├── screens/            # Main app screens
│   ├── HomeScreen.tsx  # Landing page
│   ├── ScannerScreen.tsx # Scanner wrapper
│   └── ValidationScreen.tsx # Validation results
├── services/           # Business logic
│   ├── QRBillParser.ts # QR code data parser
│   ├── QRBillValidator.ts # SIX compliance validator
│   └── ImageProcessingService.ts # Image QR extraction
├── types/              # TypeScript type definitions
│   └── QRBill.ts      # QR bill data structures
└── utils/              # Utility functions
    └── SampleData.ts   # Test data samples
```

## Validation Rules

The app validates Swiss QR bills according to **SIX Group v2.3 specifications (2025)**:

- **Header Validation**: QR type, version, character set
- **IBAN Validation**: Swiss/Liechtenstein IBAN format
- **Address Validation**: Structured vs. combined address formats
- **Amount Validation**: Currency (CHF/EUR), amount ranges
- **Reference Validation**: QR reference, creditor reference, or no reference
- **Field Length Validation**: All fields according to v2.3 specifications
- **Character Set Validation**: UTF-8 compliance
- **Enhanced Error Detection**: Comprehensive validation for v2.3 compliance

> **Note**: This validator is fully prepared for the Swiss QR-bill v2.3 specifications going live in 2025, ensuring your QR bills meet the latest standards.

## Security & Privacy

- **Zero Data Storage**: No QR bill data saved locally or remotely
- **Offline Operation**: No internet connection required
- **Memory-Only Processing**: All data cleared after validation
- **Minimal Permissions**: Only camera access for scanning
- **Transparent Validation**: Open source validation logic

## Testing

The app includes sample QR bill data for testing different scenarios:
- Valid complete QR bills
- Minimal valid QR bills
- QR bills with various reference types
- Invalid QR bills for error testing

## Building for Production

### iOS

1. Configure your Apple Developer account in Expo
2. Build the app:
```bash
expo build:ios
```

### Android

1. Configure your app signing
2. Build the app:
```bash
expo build:android
```

## Additional Features

### Raw QR Data Display
- **Line Numbers**: Original QR code content displayed with line numbers for easy reference
- **Copy Functionality**: Copy raw QR data to clipboard for debugging or analysis
- **Collapsible View**: Clean UI with expandable raw data section

### Image Processing Foundation
- **Ready for Implementation**: Foundation service architecture for QR code extraction from images
- **Library Recommendations**: Comprehensive guide for implementing production image processing
- **Error Handling**: Structured error handling for various image processing scenarios
- **Documentation**: Complete implementation guide in `IMAGE_PROCESSING_GUIDE.md`

For implementing full image processing functionality, see the [Image Processing Implementation Guide](./IMAGE_PROCESSING_GUIDE.md).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the GitHub repository.

## Acknowledgments

- SIX Group for the Swiss QR bill specifications
- Expo team for the excellent development platform
- React Native Paper for the Material Design components
