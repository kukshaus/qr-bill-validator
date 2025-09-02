/**
 * Home Screen Component
 * Main entry point of the app with scan options
 */

import React, { useState } from 'react';
import { StyleSheet, View, Image, ScrollView, Modal, TouchableOpacity } from 'react-native';
import { Card, Text, Button, List, Surface, ActivityIndicator } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';

interface HomeScreenProps {
  onScanQRCode: () => void;
  onUploadImage: () => void;
  isProcessingImage?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onScanQRCode,
  onUploadImage,
  isProcessingImage = false,
}) => {
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section with Gradient */}
      <LinearGradient
        colors={['#007AFF', '#5856D6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        {/* Header with Info Button */}
        <View style={styles.heroHeader}>
          <View style={styles.headerPlaceholder} />
          <TouchableOpacity 
            style={styles.headerInfoButton} 
            onPress={() => setInfoModalVisible(true)}
          >
            <Text style={styles.headerInfoIcon}>ℹ️</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.heroContent}>
          <View style={styles.iconContainer}>
            <View style={styles.swissCross}>
              <View style={styles.crossHorizontal} />
              <View style={styles.crossVertical} />
            </View>
          </View>
          <Text style={styles.title}>QR Bill Validator</Text>
          <Text style={styles.subtitle}>
            Validate Swiss QR bills with precision and speed
          </Text>
        </View>
      </LinearGradient>

      {/* Main Actions */}
      <View style={styles.actionsContainer}>
        <Surface style={styles.primaryActionCard} elevation={0}>
          <Button
            mode="contained"
            onPress={onScanQRCode}
            style={styles.primaryButton}
            labelStyle={styles.primaryButtonLabel}
            icon="qrcode-scan"
            contentStyle={styles.buttonContent}
            buttonColor="#007AFF"
          >
            Scan QR Code
          </Button>
        </Surface>
        
        {/* 
        <Surface style={styles.secondaryActionCard} elevation={0}>
          <Button
            mode="outlined"
            onPress={onUploadImage}
            style={styles.secondaryButton}
            labelStyle={styles.secondaryButtonLabel}
            icon={isProcessingImage ? undefined : "image"}
            contentStyle={styles.buttonContent}
            textColor="#007AFF"
            disabled={isProcessingImage}
            loading={isProcessingImage}
          >
            {isProcessingImage ? 'Processing...' : 'Upload Image'}
          </Button>
        </Surface>
        */}
      </View>

      {/* Features Section - Now in Modal */}
      <Modal
        visible={infoModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setInfoModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setInfoModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Features & Info</Text>
            <View style={styles.modalPlaceholder} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Features Section */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Features</Text>
              
              <View style={styles.featuresList}>
                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#34C759' }]}>
                    <Text style={styles.featureIconText}>✓</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>Complete Validation</Text>
                    <Text style={styles.featureDescription}>
                      Validates against all SIX Group requirements
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#5856D6' }]}>
                    <Text style={styles.featureIconText}>🛡️</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>Privacy First</Text>
                    <Text style={styles.featureDescription}>
                      No data stored, fully offline operation
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#FF9500' }]}>
                    <Text style={styles.featureIconText}>⚡</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>Instant Results</Text>
                    <Text style={styles.featureDescription}>
                      Real-time validation with detailed feedback
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#007AFF' }]}>
                    <Text style={styles.featureIconText}>📷</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>Smart Scanning</Text>
                    <Text style={styles.featureDescription}>
                      Camera with flashlight support for any lighting
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Credits Section */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Credits</Text>
              
              <View style={styles.creditsList}>
                <View style={styles.creditItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#FF3B30' }]}>
                    <Text style={styles.featureIconText}>🏦</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>SIX Group</Text>
                    <Text style={styles.featureDescription}>
                      Official Swiss QR-bill specifications and standards
                    </Text>
                  </View>
                </View>

                <View style={styles.creditItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#30D158' }]}>
                    <Text style={styles.featureIconText}>📱</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>React Native & Expo</Text>
                    <Text style={styles.featureDescription}>
                      Cross-platform mobile development framework
                    </Text>
                  </View>
                </View>

                <View style={styles.creditItem}>
                  <View style={[styles.featureIcon, { backgroundColor: '#8E8E93' }]}>
                    <Text style={styles.featureIconText}>👨‍💻</Text>
                  </View>
                  <View style={styles.featureContent}>
                    <Text style={styles.featureTitle}>Open Source</Text>
                    <Text style={styles.featureDescription}>
                      Built with love for the Swiss fintech community
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.disclaimer}>
          This app validates Swiss QR bills according to the official SIX Group specifications. 
          All data is processed locally on your device and is not stored or transmitted.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  // Hero Section
  heroGradient: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 20,
  },
  headerPlaceholder: {
    width: 40,
    height: 40,
  },
  headerInfoButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfoIcon: {
    fontSize: 20,
  },
  heroContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 12, // Small rounded corners instead of circle
    backgroundColor: '#da291c', // Swiss red
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  swissCross: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  crossHorizontal: {
    position: 'absolute',
    width: 32,
    height: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
  },
  crossVertical: {
    position: 'absolute',
    width: 8,
    height: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
  },
  iconText: {
    fontSize: 36,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 22,
  },
  // Actions
  actionsContainer: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    gap: 16,
  },
  primaryActionCard: {
    backgroundColor: 'transparent',
    borderRadius: 16,
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 4,
  },
  primaryButtonLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryActionCard: {
    backgroundColor: 'transparent',
    borderRadius: 16,
  },
  secondaryButton: {
    borderRadius: 16,
    paddingVertical: 4,
    borderColor: '#007AFF',
    borderWidth: 1.5,
  },
  secondaryButtonLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#007AFF',
  },
  buttonContent: {
    paddingVertical: 12,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#1C1C1E',
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(142, 142, 147, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  modalPlaceholder: {
    width: 40,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 24,
  },
  modalSection: {
    marginVertical: 24,
  },
  modalSectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  creditsList: {
    gap: 20,
  },
  creditItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  // Shared Feature Styles (used in modal)
  featuresList: {
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureIconText: {
    fontSize: 20,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 15,
    color: '#8E8E93',
    lineHeight: 20,
  },
  // Footer
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  disclaimer: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 18,
  },
});
