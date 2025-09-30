import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Phone, Apple, Sparkles } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { images } from '@/constants';
import { BlurView } from 'expo-blur';
import MaskedView from '@react-native-masked-view/masked-view';
import Svg, { Path } from 'react-native-svg';

const { height, width } = Dimensions.get('window');

// Google Logo Component
const GoogleLogo = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </Svg>
);

export default function AuthScreen() {
  const { theme, isDark } = useTheme();
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  // Button slide animations
  const button1SlideAnim = React.useRef(new Animated.Value(100)).current;
  const button2SlideAnim = React.useRef(new Animated.Value(100)).current;
  const button3SlideAnim = React.useRef(new Animated.Value(100)).current;
  const button4SlideAnim = React.useRef(new Animated.Value(100)).current;

  const button1OpacityAnim = React.useRef(new Animated.Value(0)).current;
  const button2OpacityAnim = React.useRef(new Animated.Value(0)).current;
  const button3OpacityAnim = React.useRef(new Animated.Value(0)).current;
  const button4OpacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Orb pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Button slide-up animations with stagger
    const animateButton = (slideAnim, opacityAnim, delay) => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 600,
          delay,
          useNativeDriver: true,
        }),
      ]).start();
    };

    animateButton(button1SlideAnim, button1OpacityAnim, 300);
    animateButton(button2SlideAnim, button2OpacityAnim, 450);
    animateButton(button3SlideAnim, button3OpacityAnim, 600);
    animateButton(button4SlideAnim, button4OpacityAnim, 750);
  }, []);

  const accentGradient = isDark
    ? ['#8B5CF6', '#EC4899', '#F59E0B']
    : ['#7C3AED', '#DB2777', '#F59E0B'];
  const gradientColors = isDark
    ? ['rgba(15, 23, 42, 1)', 'rgba(33, 42, 54,1)']
    : ['rgba(250, 250, 250, 1)', 'rgba(226, 232, 240, 1)'];

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      {/* Animated Background Orbs */}
      <View style={styles.orbContainer}>
        <Animated.View
          style={[
            styles.orb,
            styles.orb1,
            {
              transform: [{ scale: pulseAnim }],
              backgroundColor: isDark ? '#8B5CF680' : '#7C3AED40',
            },
          ]}
        />
        <Animated.View
          style={[
            styles.orb,
            styles.orb2,
            {
              transform: [{ scale: pulseAnim }],
              backgroundColor: isDark ? '#EC489980' : '#DB277740',
            },
          ]}
        />
        <Animated.View
          style={[
            styles.orb,
            styles.orb3,
            {
              transform: [{ scale: pulseAnim }],
              backgroundColor: isDark ? '#F59E0B80' : '#F59E0B40',
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        {/* Hero Section */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <LinearGradient
              style={styles.logoGradientContainer}
              colors={accentGradient}
            >
              <Image
                source={images.logo}
                style={styles.logo}
                resizeMode="contain"
              />
            </LinearGradient>
          </View>

          <View style={styles.titleContainer}>
            <Text
              style={[styles.title, { color: isDark ? '#FFFFFF' : '#0F172A' }]}
            >
              Welcome to{'\n'}
            </Text>
            <MaskedView
              maskElement={
                <Text style={[styles.title, styles.gradientText]}>
                  FoodDeals
                </Text>
              }
            >
              <LinearGradient
                colors={accentGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientTextContainer}
              >
                <Text
                  style={[styles.title, styles.gradientText, { opacity: 0 }]}
                >
                  FoodDeals
                </Text>
              </LinearGradient>
            </MaskedView>
          </View>

          <View style={styles.subtitleContainer}>
            <Sparkles color={isDark ? '#A78BFA' : '#7C3AED'} size={16} />
            <Text
              style={[
                styles.subtitle,
                { color: isDark ? '#CBD5E1' : '#475569' },
              ]}
            >
              Discover exclusive deals & save big
            </Text>
          </View>
        </View>

        {/* Auth Buttons with Slide Animations */}
        <View style={styles.authButtons}>
          {/* Phone Button */}
          <Animated.View
            style={{
              opacity: button1OpacityAnim,
              transform: [{ translateY: button1SlideAnim }],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/auth/phone-login')}
            >
              <LinearGradient
                colors={accentGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryButton}
              >
                <View style={styles.iconContainer}>
                  <Phone color="#FFFFFF" size={22} strokeWidth={2.5} />
                </View>
                <Text style={styles.primaryButtonText}>
                  Continue with Phone
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Google Button */}
          <Animated.View
            style={{
              opacity: button2OpacityAnim,
              transform: [{ translateY: button2SlideAnim }],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => console.log('Google sign in')}
            >
              <BlurView
                intensity={isDark ? 30 : 80}
                tint={isDark ? 'dark' : 'light'}
                style={[
                  styles.glassButton,
                  {
                    backgroundColor: isDark ? '#FFFFFF15' : '#FFFFFF80',
                    borderColor: isDark ? '#FFFFFF20' : '#00000010',
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: isDark ? '#FFFFFF15' : '#FFFFFF' },
                  ]}
                >
                  <GoogleLogo size={22} />
                </View>
                <Text
                  style={[
                    styles.glassButtonText,
                    { color: isDark ? '#FFFFFF' : '#1F2937' },
                  ]}
                >
                  Continue with Google
                </Text>
              </BlurView>
            </TouchableOpacity>
          </Animated.View>

          {/* Apple Button */}
          <Animated.View
            style={{
              opacity: button3OpacityAnim,
              transform: [{ translateY: button3SlideAnim }],
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => console.log('Apple sign in')}
            >
              <BlurView
                intensity={isDark ? 30 : 80}
                tint={isDark ? 'dark' : 'light'}
                style={[
                  styles.glassButton,
                  {
                    backgroundColor: isDark ? '#FFFFFF15' : '#FFFFFF80',
                    borderColor: isDark ? '#FFFFFF20' : '#00000010',
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: isDark ? '#FFFFFF15' : '#FFFFFF' },
                  ]}
                >
                  <Apple
                    color={isDark ? '#FFFFFF' : '#1F2937'}
                    size={22}
                    strokeWidth={2.5}
                  />
                </View>
                <Text
                  style={[
                    styles.glassButtonText,
                    { color: isDark ? '#FFFFFF' : '#1F2937' },
                  ]}
                >
                  Continue with Apple
                </Text>
              </BlurView>
            </TouchableOpacity>
          </Animated.View>

          {/* Skip Button */}
          <Animated.View
            style={{
              opacity: button4OpacityAnim,
              transform: [{ translateY: button4SlideAnim }],
            }}
          >
            <TouchableOpacity
              style={styles.skipButton}
              onPress={() => router.replace('/(tabs)')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.skipButtonText,
                  { color: isDark ? '#94A3B8' : '#64748B' },
                ]}
              >
                Skip for now
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View
            style={[
              styles.divider,
              { backgroundColor: isDark ? '#FFFFFF15' : '#00000010' },
            ]}
          />
          <Text
            style={[styles.terms, { color: isDark ? '#64748B' : '#94A3B8' }]}
          >
            By continuing, you agree to our{' '}
            <Text
              style={[
                styles.termsLink,
                { color: isDark ? '#A78BFA' : '#7C3AED' },
              ]}
            >
              Terms
            </Text>{' '}
            &{' '}
            <Text
              style={[
                styles.termsLink,
                { color: isDark ? '#A78BFA' : '#7C3AED' },
              ]}
            >
              Privacy Policy
            </Text>
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orbContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.6,
  },
  orb1: {
    width: 300,
    height: 300,
    top: -100,
    right: -50,
  },
  orb2: {
    width: 250,
    height: 250,
    bottom: 100,
    left: -80,
  },
  orb3: {
    width: 200,
    height: 200,
    top: height * 0.4,
    right: -60,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: height * 0.12,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  logoGradientContainer: {
    borderRadius: 32,
  },
  logoGradient: {
    padding: 20,
    borderRadius: 32,
  },
  logo: {
    width: 120,
    height: 120,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    lineHeight: 44,
  },
  gradientText: {
    fontSize: 36,
    fontFamily: 'Inter-Bold',
  },
  gradientTextContainer: {
    paddingVertical: 2,
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
  },
  authButtons: {
    gap: 14,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 12,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontFamily: 'Inter-SemiBold',
    flex: 1,
    textAlign: 'center',
  },
  glassButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  glassButtonText: {
    fontSize: 17,
    fontFamily: 'Inter-SemiBold',
    flex: 1,
    textAlign: 'center',
  },
  skipButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
  },
  skipButtonText: {
    fontSize: 15,
    fontFamily: 'Inter-Medium',
  },
  footer: {
    alignItems: 'center',
    gap: 16,
  },
  divider: {
    width: 60,
    height: 4,
    borderRadius: 2,
  },
  terms: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  termsLink: {
    fontFamily: 'Inter-SemiBold',
  },
});
