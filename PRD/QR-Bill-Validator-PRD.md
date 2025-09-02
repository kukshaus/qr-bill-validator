# Technical Product Requirements Document (PRD)
## QR Bill Validator Mobile App

### 1. Overview
A lightweight, modern mobile app for iOS and Android that allows users to scan, upload, or enter Swiss QR bills and validates them according to the official SIX requirements. The app provides clear, actionable feedback to the user.

---

### 2. Target Platforms
- iOS (latest 2 major versions)
- Android (latest 2 major versions)
- Built with React Native (preferred for cross-platform, modern UI, and rapid development)

---

### 3. Core Features

#### 3.1. QR Bill Input
- Scan QR code using device camera (primary method)
- Option to upload an image from gallery
- Manual entry of bill data (fallback)

#### 3.2. Validation
- Parse QR code and extract bill data
- Validate all fields according to SIX requirements (structure, IBAN, reference, amount, currency, creditor, debtor, etc.)
- Show clear pass/fail status for each validation rule

#### 3.3. Output & Feedback
- Display validation results in a modern, user-friendly UI
- Highlight errors and provide explanations
- Show the parsed bill data in a readable format

#### 3.4. Security & Privacy Features
- **Zero Data Storage**: No QR bill data saved locally or remotely
- **Offline Operation**: No internet connection required
- **Memory-Only Processing**: All data cleared after validation
- **Minimal Permissions**: Only camera access for scanning
- **Open Source**: Transparent validation logic (if desired)

---

### 4. Technical Requirements

#### 4.1. Cross-Platform Framework
- **React Native** (recommended) - Native performance for iOS and Android
  - Expo SDK for rapid development and testing
  - React Native CLI for production builds
- **Alternative**: Flutter (Dart) - Google's cross-platform framework
- **Target OS versions**:
  - iOS 12.0+ (supports iPhone 6s and newer)
  - Android API Level 21+ (Android 5.0+)

#### 4.2. Core Libraries & Dependencies
- **QR Code Scanning**: 
  - `expo-camera` or `react-native-vision-camera`
  - `expo-barcode-scanner` for QR code detection
- **Image Processing**: 
  - `expo-image-picker` for gallery uploads
  - `react-native-image-resizer` for optimization
- **UI Framework**: 
  - `react-native-paper` (Material Design)
  - `@react-navigation/native` for navigation
- **Validation**: 
  - Custom TypeScript/JavaScript validation engine
  - `iban` library for IBAN validation
  - No external API dependencies

#### 4.3. Security & Privacy Architecture
- **Zero Data Persistence**: 
  - No local database (SQLite, Realm, etc.)
  - No file system storage of QR bill data
  - All data processed in memory only
- **No Network Communication**:
  - Fully offline application
  - No API calls, telemetry, or analytics
  - No crash reporting services
- **Data Handling**:
  - QR data cleared from memory after validation
  - Camera permissions only for scanning
  - No clipboard access or data sharing

#### 4.4. Code Architecture
- **Modular Design**:
  - `/src/components/` - UI components (Scanner, Results, Manual Entry)
  - `/src/services/` - Validation logic and QR parsing
  - `/src/utils/` - Helper functions and constants
  - `/src/types/` - TypeScript interfaces for QR bill structure
- **State Management**: React Context API (no Redux needed for simplicity)
- **Testing**: Jest + React Native Testing Library
- **Code Quality**: ESLint + Prettier + TypeScript strict mode

#### 4.5. Compliance & Standards
- All validation rules implemented per SIX Group specifications
- Swiss QR-bill standard (ISO 20022) compliance
- GDPR compliant (no data collection)
- App store compliance (iOS App Store, Google Play Store)

---

### 5. User Flow

1. Launch app → Home screen with "Scan QR Bill" button
2. User scans QR code (or uploads/enters data)
3. App parses and validates the bill
4. Results screen: shows validation status, errors, and parsed data

---

### 6. Deliverables

#### 6.1. Application
- Cross-platform mobile app (iOS & Android)
- App store ready builds (.ipa for iOS, .apk/.aab for Android)
- Source code with TypeScript implementation

#### 6.2. Documentation
- Technical documentation and API reference
- User manual / help screens
- Security and privacy policy documentation

#### 6.3. Quality Assurance
- Unit tests for all validation logic (95%+ coverage)
- Integration tests for QR scanning and validation flow
- Manual testing checklist for both platforms

#### 6.4. Assets
- App icons for iOS and Android (all required sizes)
- Screenshots for app stores (multiple device sizes)
- Privacy policy and terms of service (if required for app stores)

---

Let me know if you want to proceed with the initial project setup or need any changes to this PRD!
