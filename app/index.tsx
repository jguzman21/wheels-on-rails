import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const PRIMARY = '#0052CC';
const PRIMARY_LIGHT = '#E8F0FE';
const BACKGROUND = '#FFFFFF';

export default function OnboardingScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoOuter}>
          <View style={styles.logoInner}>
            <Text style={styles.trainIcon}>🚆</Text>
            <View style={styles.accessibilityBadge}>
              <Text style={styles.accessibilityIcon}>♿</Text>
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Wheels on Rails</Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Accessible subway routes,{'\n'}
          planned around you.
        </Text>

        {/* Features */}
        <View style={styles.featureCard}>
          <View style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureIconText}>⚙</Text>
            </View>

            <Text style={styles.featureText}>
              Set your exact accessibility needs once
            </Text>
          </View>

          <View style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureIconText}>⌕</Text>
            </View>

            <Text style={styles.featureText}>
              Find routes that actually work for you
            </Text>
          </View>

          <View style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureIconText}>♥</Text>
            </View>

            <Text style={styles.featureText}>
              Save your favorite routes for quick access
            </Text>
          </View>
        </View>
      </View>

      {/* Get Started */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace('/(tabs)')}
          accessibilityLabel="Get Started"
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PRIMARY,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },

  logoOuter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  trainIcon: {
    fontSize: 40,
  },

  accessibilityBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: PRIMARY_LIGHT,
    borderRadius: 12,
    padding: 2,
  },

  accessibilityIcon: {
    fontSize: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: BACKGROUND,
    textAlign: 'center',
    marginTop: 20,
  },

  tagline: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 26,
  },

  featureCard: {
    marginTop: 48,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
  },

  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  featureIcon: {
    backgroundColor: BACKGROUND,
    borderRadius: 10,
    padding: 6,
    marginRight: 12,
  },

  featureIconText: {
    fontSize: 18,
    color: PRIMARY,
  },

  featureText: {
    color: BACKGROUND,
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },

  buttonContainer: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },

  button: {
    backgroundColor: BACKGROUND,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },

  buttonText: {
    fontSize: 18,
    fontWeight: '800',
    color: PRIMARY,
  },
});