import React, {useState, useEffect} from 'react';
import {
  View,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  Avatar,
  List,
  Divider,
} from 'react-native-paper';
import {useRouter} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {storage} from '@/utils/storage';
import {User} from '@/types';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';
import {
  Settings,
  LogOut,
  ChevronRight,
  Shield,
} from 'lucide-react-native';
import AnimatedBackground from '@/components/AnimatedBackground';

export default function OfficerProfileScreen() {
  const router = useRouter();
  const {isDark} = useTheme();
  const {t} = useLanguage();
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const userData = await storage.getUser();
    setUser(userData);
  };

  const handleLogout = () => {
    Alert.alert(t.confirm || 'Konfirmasi', t.logoutConfirm || 'Apakah Anda yakin ingin keluar?', [
      {text: t.cancel || 'Batal', style: 'cancel'},
      {
        text: t.logout || 'Keluar',
        style: 'destructive',
        onPress: async () => {
          await storage.removeUser();
          router.replace('/login');
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View
        className={`flex-1 justify-center items-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
        style={{backgroundColor: isDark ? '#111827' : '#f9fafb'}}>
        <Text
          variant="bodyLarge"
          className={isDark ? 'text-red-400' : 'text-red-600'}>
          {t.noUserData || 'Tidak ada data pengguna'}
        </Text>
      </View>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`} style={{backgroundColor: isDark ? '#111827' : '#f9fafb'}}>
      <AnimatedBackground />
      <ScrollView
        showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View
        className={`pt-12 pb-8 px-6 ${isDark ? 'bg-gradient-to-br from-blue-900 to-indigo-900' : 'bg-gradient-to-br from-blue-500 to-indigo-600'}`}
        style={{paddingTop: insets.top + 48}}>
        <View className="items-center">
          <View className="bg-white/20 backdrop-blur-sm p-1 rounded-full mb-4">
            <Avatar.Text
              size={100}
              label={getInitials(user.name)}
              className={isDark ? 'bg-blue-800' : 'bg-white'}
              style={{
                backgroundColor: isDark ? '#1e3a8a' : '#ffffff',
              }}
            />
          </View>
          <Text
            variant="headlineSmall"
            className="text-white font-bold text-2xl mb-2">
            {user.name}
          </Text>
          <Text variant="bodyMedium" className="text-white/90 text-base mb-4">
            {user.email}
          </Text>
          <View className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
            <View className="flex-row items-center">
              <Shield size={16} color="#fff" />
              <Text variant="bodySmall" className="text-white font-semibold ml-2">
                {t.officer || 'Petugas'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Profile Information */}
      <Card
        className={`mx-4 mt-4 mb-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <Card.Content className="p-0">
          <View
            className={`px-4 py-3 rounded-t-2xl ${isDark ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
            <Text
              variant="titleMedium"
              className={`font-bold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
              {t.profileInformation || 'Profile Information'}
            </Text>
          </View>
          <Divider />
          <View
            className={`px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <View className="flex-row items-center">
              <View
                className={`p-2 rounded-lg mr-3 ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}`}>
                <Text className={`font-bold ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>
                  👤
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  variant="bodySmall"
                  className={`text-xs mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {t.fullname || 'Full Name'}
                </Text>
                <Text
                  variant="bodyMedium"
                  className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {user.name}
                </Text>
              </View>
            </View>
          </View>
          <View
            className={`px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <View className="flex-row items-center">
              <View
                className={`p-2 rounded-lg mr-3 ${isDark ? 'bg-green-900/50' : 'bg-green-100'}`}>
                <Text className={`font-bold ${isDark ? 'text-green-300' : 'text-green-600'}`}>
                  ✉️
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  variant="bodySmall"
                  className={`text-xs mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {t.email || 'Email'}
                </Text>
                <Text
                  variant="bodyMedium"
                  className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {user.email}
                </Text>
              </View>
            </View>
          </View>
          {user.phone && (
            <View className={`px-4 py-3 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <View className="flex-row items-center">
                <View
                  className={`p-2 rounded-lg mr-3 ${isDark ? 'bg-purple-900/50' : 'bg-purple-100'}`}>
                  <Text className={`font-bold ${isDark ? 'text-purple-300' : 'text-purple-600'}`}>
                    📱
                  </Text>
                </View>
                <View className="flex-1">
                  <Text
                    variant="bodySmall"
                    className={`text-xs mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {t.phoneNumber || 'Phone Number'}
                  </Text>
                  <Text
                    variant="bodyMedium"
                    className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {user.phone}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Actions */}
      <Card
        className={`mx-4 mb-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <Card.Content className="p-0">
          <List.Item
            title={t.settings || 'Settings'}
            description={t.settingsDesc || 'Appearance, language, and more'}
            titleStyle={{color: isDark ? '#fff' : '#1f2937'}}
            descriptionStyle={{color: isDark ? '#9ca3af' : '#6b7280'}}
            left={props => (
              <View
                className={`p-2 rounded-lg ml-2 ${isDark ? 'bg-indigo-900/50' : 'bg-indigo-100'}`}>
                <Settings size={20} color="#6366f1" />
              </View>
            )}
            right={props => (
              <ChevronRight size={20} color={isDark ? '#9ca3af' : '#9ca3af'} />
            )}
            onPress={() => router.push('/settings')}
            className="px-4"
          />
        </Card.Content>
      </Card>

      {/* Logout Button */}
      <Button
        mode="outlined"
        onPress={handleLogout}
        icon={() => <LogOut size={20} color="#ef4444" />}
        textColor="#ef4444"
        className={`mx-4 mb-6 rounded-xl ${isDark ? 'border-red-600' : 'border-red-500'}`}
        style={{
          borderColor: isDark ? '#dc2626' : '#ef4444',
        }}
        contentStyle={{paddingVertical: 8}}>
        {t.logout || 'Logout'}
      </Button>
      </ScrollView>
    </View>
  );
}


