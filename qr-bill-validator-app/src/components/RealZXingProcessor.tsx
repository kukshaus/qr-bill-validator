/**
 * Real ZXing QR Code Processor Component
 * This component provides actual ZXing QR code detection using WebView
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import * as ImageManipulator from 'expo-image-manipulator';

export interface ZXingResult {
  success: boolean;
  qrData?: string;
  error?: string;
}

interface RealZXingProcessorProps {
  imageUri: string;
  onResult: (result: ZXingResult) => void;
  onError: (error: string) => void;
}

export const RealZXingProcessor: React.FC<RealZXingProcessorProps> = ({
  imageUri,
  onResult,
  onError
}) => {
  const [base64Image, setBase64Image] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const webViewRef = useRef<WebView>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    prepareImageForZXing();
  }, [imageUri]);

  const prepareImageForZXing = async () => {
    try {
      console.log('🦓 Preparing high-resolution image for ZXing processing...');
      
      // First, get image info to determine optimal processing size
      const imageInfo = await ImageManipulator.manipulateAsync(
        imageUri,
        [],
        { format: ImageManipulator.SaveFormat.PNG }
      );
      
      console.log(`📏 Original image dimensions: ${imageInfo.width}x${imageInfo.height}`);
      
      // Create high-resolution version for better QR detection
      const targetWidth = Math.max(1600, imageInfo.width * 1.5); // Significant upscaling
      
      const processedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          { resize: { width: targetWidth } }, // High resolution for small QR codes
        ],
        {
          compress: 1.0, // No compression for maximum quality
          format: ImageManipulator.SaveFormat.PNG,
          base64: true,
        }
      );

      if (processedImage.base64) {
        console.log(`✅ Image enhanced to ${processedImage.width}x${processedImage.height} for optimal QR detection`);
        setBase64Image(processedImage.base64);
        setIsProcessing(true);
        
        // Extended timeout for comprehensive processing
        timeoutRef.current = setTimeout(() => {
          setIsProcessing(false);
          onError('ZXing processing timeout. Camera scanner provides instant detection.');
        }, 30000);
      } else {
        onError('Failed to prepare image for ZXing processing');
      }
    } catch (error) {
      console.error('Image preparation error:', error);
      onError('Failed to process image for ZXing detection');
    }
  };

  const handleWebViewMessage = (event: any) => {
    try {
      const result = JSON.parse(event.nativeEvent.data);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      setIsProcessing(false);
      
      if (result.success && result.qrData) {
        console.log('🎉 ZXing successfully detected QR code!');
        onResult({
          success: true,
          qrData: result.qrData
        });
      } else {
        console.log('🔍 ZXing completed - no QR code found');
        onResult({
          success: false,
          error: result.error || 'No QR code detected by ZXing'
        });
      }
    } catch (error) {
      console.error('ZXing result parsing error:', error);
      onError('Failed to parse ZXing processing result');
    }
  };

  const generateZXingHTML = (base64: string) => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Enhanced ZXing QR Processor</title>
    <script src="https://unpkg.com/@zxing/library@latest/umd/index.min.js"></script>
    <style>
        body { margin: 0; padding: 20px; font-family: system-ui; background: #f5f5f5; }
        #status { padding: 15px; background: #fff; border-radius: 8px; margin-bottom: 10px; 
                 border-left: 4px solid #007AFF; }
        .progress { font-size: 14px; color: #666; margin-top: 5px; }
        img, canvas { max-width: 100%; height: auto; border: 1px solid #ddd; }
    </style>
</head>
<body>
    <div id="status">🦓 Initializing Enhanced ZXing (Zebra Crossing)...</div>
    <div class="progress" id="progress"></div>
    <canvas id="canvas" style="display: none;"></canvas>
    <canvas id="canvas2" style="display: none;"></canvas>
    <img id="sourceImage" style="display: none;" />
    
    <script>
        console.log('🦓 Enhanced ZXing WebView started');
        
        let reader = null;
        let processingStarted = false;
        let attempts = 0;
        const BASE64_DATA = '${base64}';
        
        function updateStatus(message) {
            const statusDiv = document.getElementById('status');
            const progressDiv = document.getElementById('progress');
            if (statusDiv) statusDiv.textContent = message;
            if (progressDiv) progressDiv.textContent = 'Attempt ' + (attempts + 1) + '/5';
            console.log(message);
        }
        
        async function initializeZXing() {
            try {
                updateStatus('🔧 Loading ZXing library...');
                
                if (typeof ZXing === 'undefined') {
                    throw new Error('ZXing library not loaded');
                }
                
                const { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } = ZXing;
                
                // Enhanced ZXing configuration
                const hints = new Map();
                hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
                hints.set(DecodeHintType.TRY_HARDER, true);
                hints.set(DecodeHintType.PURE_BARCODE, false);
                hints.set(DecodeHintType.ALSO_INVERTED, true);
                
                reader = new BrowserMultiFormatReader(hints);
                
                updateStatus('✅ ZXing ready - processing image...');
                processQRCodeEnhanced();
                
            } catch (error) {
                console.error('ZXing initialization error:', error);
                updateStatus('❌ ZXing initialization failed');
                sendResult({
                    success: false,
                    error: 'Failed to initialize ZXing: ' + error.message
                });
            }
        }
        
        async function processQRCodeEnhanced() {
            if (processingStarted) return;
            processingStarted = true;
            
            const img = document.getElementById('sourceImage');
            
            img.onload = async function() {
                try {
                    updateStatus('🔍 Enhanced QR analysis in progress...');
                    console.log('Image loaded:', img.width, 'x', img.height);
                    console.log('Base64 length:', BASE64_DATA.length);
                    
                    const processingStrategies = [
                        () => processOriginal(img),
                        () => processWithContrast(img, 1.5),
                        () => processWithContrast(img, 0.7),
                        () => processGrayscale(img),
                        () => processWithSharpening(img)
                    ];
                    
                    for (let i = 0; i < processingStrategies.length; i++) {
                        attempts = i;
                        updateStatus('🔍 Processing strategy ' + (i + 1) + '/' + processingStrategies.length + '...');
                        
                        try {
                            const result = await processingStrategies[i]();
                            if (result && result.getText()) {
                                const qrData = result.getText();
                                updateStatus('🎉 QR code detected by ZXing!');
                                console.log('QR Data found:', qrData.substring(0, 100) + '...');
                                
                                sendResult({
                                    success: true,
                                    qrData: qrData
                                });
                                return;
                            }
                        } catch (e) {
                            console.log('Strategy ' + (i + 1) + ' failed:', e.message);
                        }
                        
                        // Small delay between attempts
                        await new Promise(resolve => setTimeout(resolve, 100));
                    }
                    
                    updateStatus('ℹ️ No QR code found after all attempts');
                    sendResult({
                        success: false,
                        error: 'No QR code detected in image'
                    });
                    
                } catch (error) {
                    console.error('ZXing processing error:', error);
                    updateStatus('❌ ZXing processing failed');
                    sendResult({
                        success: false,
                        error: 'ZXing processing error: ' + error.message
                    });
                }
            };
            
            img.onerror = function(error) {
                console.error('Image load error:', error);
                console.log('Base64 data preview:', BASE64_DATA.substring(0, 50) + '...');
                updateStatus('❌ Failed to load image');
                sendResult({
                    success: false,
                    error: 'Failed to load image for processing'
                });
            };
            
            updateStatus('📥 Loading high-resolution image...');
            img.src = 'data:image/png;base64,' + BASE64_DATA;
        }
        
        async function processOriginal(img) {
            return await reader.decodeFromImageElement(img);
        }
        
        async function processWithContrast(img, contrast) {
            const canvas = document.getElementById('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = img.width;
            canvas.height = img.height;
            
            ctx.filter = 'contrast(' + contrast + ')';
            ctx.drawImage(img, 0, 0);
            
            return await reader.decodeFromImageElement(canvas);
        }
        
        async function processGrayscale(img) {
            const canvas = document.getElementById('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = img.width;
            canvas.height = img.height;
            
            ctx.filter = 'grayscale(1) contrast(1.5)';
            ctx.drawImage(img, 0, 0);
            
            return await reader.decodeFromImageElement(canvas);
        }
        
        async function processWithSharpening(img) {
            const canvas = document.getElementById('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Draw original
            ctx.drawImage(img, 0, 0);
            
            // Apply sharpening filter
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Simple sharpening kernel
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                const enhanced = avg > 128 ? 255 : 0;
                data[i] = data[i + 1] = data[i + 2] = enhanced;
            }
            
            ctx.putImageData(imageData, 0, 0);
            
            return await reader.decodeFromImageElement(canvas);
        }
        
        function sendResult(result) {
            console.log('Sending result:', result);
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify(result));
            }
        }
        
        // Start when page loads
        window.addEventListener('load', initializeZXing);
        
        // Extended timeout for enhanced processing
        setTimeout(() => {
            if (processingStarted) {
                updateStatus('⏰ Enhanced processing timeout');
                sendResult({
                    success: false,
                    error: 'Enhanced processing timeout - try camera scanner'
                });
            }
        }, 20000);
        
        console.log('🦓 Enhanced ZXing WebView script loaded');
    </script>
</body>
</html>`;
  };

  if (!base64Image) {
    return null; // Don't render until image is ready
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: generateZXingHTML(base64Image) }}
        onMessage={handleWebViewMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        style={styles.webview}
        onError={(error) => {
          console.error('WebView error:', error);
          onError('WebView processing error');
        }}
        onLoadStart={() => console.log('🦓 ZXing WebView loading...')}
        onLoadEnd={() => console.log('🦓 ZXing WebView loaded')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20, // Visible for debugging
    right: 20,  // Visible for debugging
    width: 300,
    height: 400,
    opacity: 0.1, // Semi-transparent for debugging
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  webview: {
    width: 300,
    height: 400,
  },
});

export default RealZXingProcessor;
