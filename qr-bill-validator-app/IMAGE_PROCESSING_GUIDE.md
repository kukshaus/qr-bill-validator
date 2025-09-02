# QR Code Image Processing Implementation Guide

## Overview

This document provides a comprehensive guide for implementing QR code extraction from images in the Swiss QR Bill Validator app. The current implementation includes a foundation service and UI components, but requires additional native libraries for full functionality.

## Current Implementation Status

✅ **Completed Features:**
- Image picker integration (expo-image-picker)
- UI components for image upload
- Foundation service architecture
- Error handling and user feedback
- Line numbers in raw QR data display

⚠️ **Pending Implementation:**
- Native QR code detection from images
- Image preprocessing capabilities
- Production-ready error handling

## Recommended Libraries

### 1. Google ML Kit (Recommended)

**Package:** `@react-native-ml-kit/barcode-scanning`

**Pros:**
- High accuracy and performance
- Supports multiple barcode/QR formats
- Offline processing
- Regular updates from Google

**Installation:**
```bash
npm install @react-native-ml-kit/barcode-scanning
cd ios && pod install  # iOS only
```

**Implementation Example:**
```typescript
import { BarcodeFormat, scanBarcodes } from '@react-native-ml-kit/barcode-scanning';

const extractQRFromImage = async (imageUri: string) => {
  try {
    const barcodes = await scanBarcodes(imageUri, [BarcodeFormat.QR_CODE]);
    
    // Find Swiss QR bill (starts with 'SPC')
    const swissQR = barcodes.find(barcode => 
      barcode.rawValue?.startsWith('SPC')
    );
    
    if (!swissQR) {
      throw new Error('No Swiss QR bill found in image');
    }
    
    return {
      success: true,
      qrData: swissQR.rawValue,
      boundingBox: swissQR.boundingBox,
      confidence: swissQR.confidence
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};
```

### 2. React Native QR Code Local Image

**Package:** `react-native-qrcode-local-image`

**Pros:**
- Specifically designed for local image QR scanning
- Lightweight
- Simple API

**Installation:**
```bash
npm install react-native-qrcode-local-image
cd ios && pod install  # iOS only
```

**Implementation Example:**
```typescript
import QRCodeLocalImage from 'react-native-qrcode-local-image';

const extractQRFromImage = async (imageUri: string) => {
  try {
    const qrValue = await QRCodeLocalImage.decode(imageUri);
    
    if (!qrValue.startsWith('SPC')) {
      throw new Error('Image does not contain a Swiss QR bill');
    }
    
    return {
      success: true,
      qrData: qrValue
    };
  } catch (error) {
    return {
      success: false,
      error: 'No QR code found in image'
    };
  }
};
```

### 3. Vision Camera with QR Plugin

**Package:** `react-native-vision-camera` + `vision-camera-code-scanner`

**Pros:**
- High performance
- Real-time scanning capabilities
- Advanced camera controls
- Can be used for both live scanning and image processing

**Installation:**
```bash
npm install react-native-vision-camera vision-camera-code-scanner
cd ios && pod install  # iOS only
```

## Implementation Steps

### Step 1: Choose and Install Library

Select the most appropriate library based on your requirements:
- **ML Kit**: Best overall choice for most applications
- **QR Code Local Image**: Simplest implementation
- **Vision Camera**: Most advanced features

### Step 2: Update ImageProcessingService

Replace the placeholder implementation in `src/services/ImageProcessingService.ts`:

```typescript
// Example with ML Kit
import { BarcodeFormat, scanBarcodes } from '@react-native-ml-kit/barcode-scanning';

export class ImageProcessingService {
  static async extractQRCodeFromImage(
    imageUri: string,
    options: ImageProcessingOptions = {}
  ): Promise<QRCodeExtractionResult> {
    const startTime = Date.now();
    
    try {
      const barcodes = await scanBarcodes(imageUri, [BarcodeFormat.QR_CODE]);
      
      if (barcodes.length === 0) {
        return {
          success: false,
          error: 'No QR code found in the image',
          processingTime: Date.now() - startTime,
        };
      }
      
      // Look for Swiss QR bill format
      const swissQRBill = barcodes.find(barcode => 
        barcode.rawValue?.startsWith('SPC\n0200\n1\n')
      );
      
      if (!swissQRBill) {
        return {
          success: false,
          error: 'No Swiss QR bill found in the image',
          processingTime: Date.now() - startTime,
        };
      }
      
      return {
        success: true,
        qrData: swissQRBill.rawValue,
        processingTime: Date.now() - startTime,
      };
      
    } catch (error) {
      return {
        success: false,
        error: `Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        processingTime: Date.now() - startTime,
      };
    }
  }
}
```

### Step 3: Update ScannerScreen

Modify `src/screens/ScannerScreen.tsx` to use the image processing service:

```typescript
import { ImageProcessingService } from '../services/ImageProcessingService';

const handleImagePicker = async () => {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const extractionResult = await ImageProcessingService.extractQRCodeFromImage(
        result.assets[0].uri
      );
      
      if (extractionResult.success && extractionResult.qrData) {
        onScanComplete(extractionResult.qrData);
      } else {
        Alert.alert(
          'QR Code Not Found',
          extractionResult.error || 'Could not extract QR code from the selected image.'
        );
      }
    }
  } catch (error) {
    Alert.alert('Error', 'Failed to process the selected image');
  }
};
```

### Step 4: Configure Platform Permissions

#### iOS (ios/Info.plist)
```xml
<key>NSCameraUsageDescription</key>
<string>This app needs access to camera to scan QR codes</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>This app needs access to photo library to scan QR codes from images</string>
```

#### Android (android/app/src/main/AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
```

### Step 5: Enhanced Error Handling

Implement comprehensive error handling for various scenarios:

```typescript
export enum ImageProcessingError {
  NO_QR_CODE = 'NO_QR_CODE',
  INVALID_FORMAT = 'INVALID_FORMAT',
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  FILE_NOT_FOUND = 'FILE_NOT_FOUND'
}

export const getErrorMessage = (errorType: ImageProcessingError): string => {
  switch (errorType) {
    case ImageProcessingError.NO_QR_CODE:
      return 'No QR code found in the selected image. Please try a different image.';
    case ImageProcessingError.INVALID_FORMAT:
      return 'The QR code found is not a Swiss QR bill. Please scan a valid Swiss QR bill.';
    case ImageProcessingError.PROCESSING_FAILED:
      return 'Failed to process the image. Please try again or use a different image.';
    case ImageProcessingError.PERMISSION_DENIED:
      return 'Permission denied. Please allow access to your photo library in settings.';
    case ImageProcessingError.FILE_NOT_FOUND:
      return 'Selected image file could not be found or accessed.';
    default:
      return 'An unexpected error occurred while processing the image.';
  }
};
```

## Testing Strategy

### Test Cases

1. **Valid Swiss QR Bill Images**
   - High resolution QR bills
   - Low resolution QR bills
   - Rotated QR bills
   - QR bills with partial visibility

2. **Invalid Images**
   - Images without QR codes
   - Images with non-Swiss QR codes
   - Corrupted images
   - Very low quality images

3. **Edge Cases**
   - Multiple QR codes in one image
   - Very large image files
   - Network connectivity issues
   - Permission denied scenarios

### Sample Test Implementation

```typescript
describe('Image Processing Service', () => {
  test('should extract QR code from valid Swiss QR bill image', async () => {
    const result = await ImageProcessingService.extractQRCodeFromImage(
      'path/to/valid-qr-bill.jpg'
    );
    
    expect(result.success).toBe(true);
    expect(result.qrData).toMatch(/^SPC\n0200\n1\n/);
  });
  
  test('should handle image without QR code', async () => {
    const result = await ImageProcessingService.extractQRCodeFromImage(
      'path/to/no-qr-image.jpg'
    );
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('No QR code found');
  });
});
```

## Performance Considerations

### Image Optimization

1. **Resize large images** before processing to improve performance
2. **Enhance contrast** for better QR code detection
3. **Cache processing results** to avoid reprocessing the same image
4. **Implement progressive loading** for large images

### Memory Management

```typescript
// Example of optimized image processing
const optimizeImageForProcessing = async (imageUri: string) => {
  const imageInfo = await ImageManipulator.manipulateAsync(
    imageUri,
    [
      { resize: { width: 1024 } }, // Limit width to 1024px
      { crop: { originX: 0, originY: 0, width: 1024, height: 1024 } }
    ],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
  );
  
  return imageInfo.uri;
};
```

## Production Deployment

### Pre-deployment Checklist

- [ ] Choose and integrate QR detection library
- [ ] Implement comprehensive error handling
- [ ] Add image optimization
- [ ] Configure platform permissions
- [ ] Test on various device types
- [ ] Validate performance with large images
- [ ] Test offline functionality
- [ ] Implement analytics for success/failure rates

### Monitoring and Analytics

Consider adding analytics to track:
- Image processing success rates
- Common failure reasons
- Processing time metrics
- User behavior patterns

## Conclusion

The foundation for image processing is in place. Choose the appropriate library based on your specific requirements and follow the implementation steps to enable full QR code extraction from images. The ML Kit approach is recommended for most applications due to its reliability and performance.

For any questions or issues during implementation, refer to the specific library documentation or create an issue in the project repository.
