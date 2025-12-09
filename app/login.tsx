import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
} from 'react-native-paper';
import {useRouter} from 'expo-router';
import {getUserByEmail} from '@/utils/data';
import {storage} from '@/utils/storage';
import {User, Eye, EyeOff, Moon, Sun, GraduationCap, Users, Shield} from 'lucide-react-native';
import AnimatedBackgroundBoxes from '@/components/AnimatedBackgroundBoxes';
import {IconButton} from 'react-native-paper';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'siswa' | 'umum' | 'petugas'>('siswa');
  const {isDark, themeMode, setThemeMode} = useTheme();
  const {language, setLanguage, t} = useLanguage();

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const toggleDarkMode = async () => {
    const newMode = isDark ? 'light' : 'dark';
    await setThemeMode(newMode);
  };

  const checkLoginStatus = async () => {
    const user = await storage.getUser();
    if (user) {
      router.replace('/(tabs)');
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email dan password harus diisi');
      return;
    }

    setLoading(true);
    try {
      // Try to get from local storage first (registered users)
      let user = await storage.getUserByEmail(email);
      
      // If not found in local storage, try from JSON data (demo users)
      if (!user) {
        user = getUserByEmail(email);
      }
      
      // Check if user exists, password matches, and role matches
      if (user && user.password === password && user.role === selectedRole) {
        await storage.saveUser(user);
        // Redirect based on role
        if (user.role === 'petugas') {
          router.replace('/(tabs-officer)/dashboard');
        } else {
        router.replace('/(tabs)');
        }
      } else if (user && user.password === password && user.role !== selectedRole) {
        Alert.alert('Error', `Email ini terdaftar sebagai ${user.role === 'siswa' ? 'Siswa' : user.role === 'umum' ? 'Umum' : 'Petugas'}. Silakan pilih role yang sesuai.`);
      } else {
        Alert.alert('Error', 'Email atau password salah');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-blue-50'}`}
      style={{backgroundColor: isDark ? '#111827' : '#eff6ff'}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <AnimatedBackgroundBoxes />
      {/* Top Left Button - Language */}
      <View className="absolute top-12 left-4 z-20">
        <IconButton
          icon={() => <Text className="text-2xl">{language === 'id' ? '🇮🇩' : '🇬🇧'}</Text>}
          onPress={() => setLanguage(language === 'id' ? 'en' : 'id')}
          className={`${isDark ? 'bg-gray-800' : 'bg-white/90'} rounded-full shadow-lg`}
          size={24}
        />
      </View>
      {/* Top Right Button - Dark Mode */}
      <View className="absolute top-12 right-4 z-20">
        <IconButton
          icon={() => isDark ? <Sun size={24} color="#fbbf24" /> : <Moon size={24} color="#1f2937" />}
          onPress={toggleDarkMode}
          className={`${isDark ? 'bg-gray-800' : 'bg-white/90'} rounded-full shadow-lg`}
          size={24}
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        style={{zIndex: 1}}>
        <View className="flex-1 px-6 py-12 justify-center relative z-10">
          {/* Header */}
          <View className="mb-10 items-center">
            <View className="mb-6 items-center">
              <View className={`${isDark ? 'bg-gray-800' : 'bg-white'} p-4 rounded-3xl shadow-xl mb-4`}>
                <Image
                  source={require('@/assets/logo.png')}
                  className="w-36 h-36"
                  resizeMode="contain"
                  style={styles.logo}
                />
              </View>
              <Text variant="titleLarge" className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-xl text-center mb-1`}>
                {t.perpustakaan}
              </Text>
              <Text variant="bodyMedium" className={`${isDark ? 'text-gray-300' : 'text-gray-600'} text-base text-center`}>
                {t.tarunaBhakti}
              </Text>
            </View>
            <Text variant="headlineLarge" className={`${isDark ? 'text-white' : 'text-gray-900'} text-3xl font-bold mb-2`}>
              {t.welcomeBack}
            </Text>
            <Text variant="bodyLarge" className={`${isDark ? 'text-gray-300' : 'text-gray-600'} text-base text-center`}>
              {t.signInContinue}
            </Text>
          </View>

          {/* Form Card */}
          <View className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} rounded-2xl p-6 shadow-xl border`}>
            {/* Role Selection */}
            <View className="mb-5">
              <Text variant="bodyMedium" className={`${isDark ? 'text-gray-300' : 'text-gray-700'} mb-3 font-semibold`}>
                {t.loginAs || 'Masuk Sebagai'}
              </Text>
              <View className="flex-row gap-2">
                <TouchableOpacity
                  onPress={() => setSelectedRole('siswa')}
                  className={`flex-1 px-4 py-3 rounded-xl border-2 ${
                    selectedRole === 'siswa'
                      ? isDark
                        ? 'bg-blue-600 border-blue-500'
                        : 'bg-blue-500 border-blue-400'
                      : isDark
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-gray-100 border-gray-200'
                  }`}>
                  <View className="items-center">
                    <GraduationCap
                      size={24}
                      color={selectedRole === 'siswa' ? '#ffffff' : isDark ? '#9ca3af' : '#6b7280'}
                    />
                    <Text
                      className={`mt-2 text-xs font-semibold ${
                        selectedRole === 'siswa' ? 'text-white' : isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                      {t.student || 'Siswa'}
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setSelectedRole('umum')}
                  className={`flex-1 px-4 py-3 rounded-xl border-2 ${
                    selectedRole === 'umum'
                      ? isDark
                        ? 'bg-blue-600 border-blue-500'
                        : 'bg-blue-500 border-blue-400'
                      : isDark
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-gray-100 border-gray-200'
                  }`}>
                  <View className="items-center">
                    <Users
                      size={24}
                      color={selectedRole === 'umum' ? '#ffffff' : isDark ? '#9ca3af' : '#6b7280'}
                    />
                    <Text
                      className={`mt-2 text-xs font-semibold ${
                        selectedRole === 'umum' ? 'text-white' : isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                      {t.general || 'Umum'}
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setSelectedRole('petugas')}
                  className={`flex-1 px-4 py-3 rounded-xl border-2 ${
                    selectedRole === 'petugas'
                      ? isDark
                        ? 'bg-blue-600 border-blue-500'
                        : 'bg-blue-500 border-blue-400'
                      : isDark
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-gray-100 border-gray-200'
                  }`}>
                  <View className="items-center">
                    <Shield
                      size={24}
                      color={selectedRole === 'petugas' ? '#ffffff' : isDark ? '#9ca3af' : '#6b7280'}
                    />
                    <Text
                      className={`mt-2 text-xs font-semibold ${
                        selectedRole === 'petugas' ? 'text-white' : isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                      {t.officer || 'Petugas'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            <View className="mb-5">
              <View className={`flex-row items-center ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} rounded-xl px-4 py-3 border`}>
                <User size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
              <TextInput
                  label={t.email}
                value={email}
                onChangeText={setEmail}
                mode="flat"
                keyboardType="email-address"
                autoCapitalize="none"
                  placeholder={t.email}
                  className="flex-1 ml-3"
                style={styles.input}
                contentStyle={styles.inputContent}
                underlineColor="transparent"
                  activeUnderlineColor="transparent"
              />
              </View>
            </View>

            <View className="mb-5">
              <View className={`flex-row items-center ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} rounded-xl px-4 py-3 border`}>
                <View className="flex-1">
                <TextInput
                  label={t.password}
                  value={password}
                  onChangeText={setPassword}
                  mode="flat"
                  secureTextEntry={!showPassword}
                  placeholder={t.password}
                  className="flex-1"
                  style={styles.input}
                  contentStyle={styles.inputContent}
                  underlineColor="transparent"
                  activeUnderlineColor="transparent"
                />
              </View>
              <Button
                mode="text"
                onPress={() => setShowPassword(!showPassword)}
                  className="ml-2">
                {showPassword ? (
                    <EyeOff size={20} color="#6b7280" />
                ) : (
                    <Eye size={20} color="#6b7280" />
                )}
              </Button>
              </View>
            </View>

            <View className="mb-6 items-end">
              <Button
                mode="text"
                onPress={() => {}}
                textColor="#3b82f6"
                compact
                className="px-0">
                {t.forgotPassword}
              </Button>
            </View>

            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              className="rounded-xl py-2 mb-6 shadow-md"
              style={styles.loginButton}
              contentStyle={styles.loginButtonContent}
              buttonColor="#3b82f6"
              textColor="#fff">
              {t.login}
            </Button>

            <View className="flex-row items-center justify-center">
              <Text variant="bodyMedium" className={isDark ? 'text-gray-300' : 'text-gray-600'}>
                {t.dontHaveAccount}{' '}
              </Text>
              <Button
                mode="text"
                onPress={() => router.push('/register')}
                textColor="#3b82f6"
                className="px-0"
                contentStyle={styles.signUpButtonContent}>
                {t.signUp}
              </Button>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  input: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  inputContent: {
    paddingHorizontal: 0,
  },
  loginButton: {
    borderRadius: 12,
    elevation: 3,
  },
  loginButtonContent: {
    paddingVertical: 8,
  },
  signUpButtonContent: {
    paddingVertical: 0,
  },
  logo: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
});
