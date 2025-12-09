import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Text,
  Card,
  Surface,
  Chip,
  Button,
  IconButton,
} from 'react-native-paper';
import {useRouter, useFocusEffect} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getBookById} from '@/utils/data';
import {storage} from '@/utils/storage';
import {Borrowing, User} from '@/types';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';
import {
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  User as UserIcon,
  BookOpen,
  Bell,
  AlertCircle,
} from 'lucide-react-native';
import AnimatedBackground from '@/components/AnimatedBackground';

interface BorrowingWithBook extends Borrowing {
  book?: any;
  user?: User;
}

export default function OfficerApprovalsScreen() {
  const router = useRouter();
  const {isDark} = useTheme();
  const {t} = useLanguage();
  const insets = useSafeAreaInsets();
  const [borrowings, setBorrowings] = useState<BorrowingWithBook[]>([]);
  const [pendingBorrowings, setPendingBorrowings] = useState<BorrowingWithBook[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');

  useFocusEffect(
    useCallback(() => {
      loadBorrowings();
      
      // Real-time polling: refresh every 3 seconds when screen is focused
      const interval = setInterval(() => {
        loadBorrowings();
      }, 3000);
      
      return () => clearInterval(interval);
    }, []),
  );

  const loadBorrowings = async () => {
    const allBorrowings = await storage.getBorrowings();
    
    // Load book and user details
    const borrowingsWithDetails = await Promise.all(
      allBorrowings.map(async (borrowing: Borrowing) => {
        const book = await getBookById(borrowing.book_id);
        const allUsers = await storage.getAllUsers();
        const user = allUsers.find((u: User) => u.id === borrowing.user_id);
        return {
          ...borrowing,
          book,
          user,
        };
      }),
    );

    // Sort by date (newest first)
    borrowingsWithDetails.sort((a, b) => {
      const dateA = new Date(a.borrow_date).getTime();
      const dateB = new Date(b.borrow_date).getTime();
      return dateB - dateA;
    });

    setBorrowings(borrowingsWithDetails);
    setPendingBorrowings(
      borrowingsWithDetails.filter(b => b.status === 'pending'),
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBorrowings();
    setRefreshing(false);
  };

  const handleApprove = async (borrowingId: number) => {
    try {
      await storage.updateBorrowing(borrowingId, {status: 'approved'});
      await loadBorrowings();
      Alert.alert(t.success || 'Berhasil', t.approved || 'Peminjaman disetujui');
    } catch (error) {
      Alert.alert(t.error || 'Error', t.failedToApprove || 'Gagal menyetujui peminjaman');
    }
  };

  const handleReject = async (borrowingId: number) => {
    Alert.alert(
      t.rejectRequest || 'Tolak Permintaan',
      t.rejectConfirm || 'Apakah Anda yakin ingin menolak permintaan ini?',
      [
        {text: t.cancel || 'Batal', style: 'cancel'},
        {
          text: t.reject || 'Tolak',
          style: 'destructive',
          onPress: async () => {
            try {
              await storage.updateBorrowing(borrowingId, {status: 'rejected'});
              await loadBorrowings();
              Alert.alert(t.success || 'Berhasil', t.rejected || 'Peminjaman ditolak');
            } catch (error) {
              Alert.alert(t.error || 'Error', t.failedToReject || 'Gagal menolak peminjaman');
            }
          },
        },
      ],
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderBorrowingCard = ({item}: {item: BorrowingWithBook}) => {
    if (!item.book || !item.user) return null;

    const isPending = item.status === 'pending';
    const isNewRequest = isPending; // You can add logic to detect truly new requests

    return (
      <Card
        className={`mb-4 mx-4 rounded-xl overflow-hidden ${
          isPending
            ? isDark
              ? 'bg-yellow-900/20 border-yellow-700/50'
              : 'bg-yellow-50 border-yellow-200'
            : isDark
            ? 'bg-gray-800'
            : 'bg-white'
        }`}
        mode="elevated"
        style={{
          elevation: isPending ? 4 : 2,
          shadowColor: isPending ? '#f59e0b' : '#000',
          shadowOffset: {width: 0, height: 2},
          shadowOpacity: isPending ? 0.3 : 0.1,
          shadowRadius: isPending ? 8 : 4,
          borderWidth: isPending ? 1 : 0,
          borderColor: isPending
            ? isDark
              ? '#854d0e'
              : '#fde68a'
            : 'transparent',
        }}>
        <View className="p-4">
          {isPending && (
            <View
              className={`mb-3 -mt-2 -mx-2 px-3 py-2 rounded-t-xl flex-row items-center ${
                isDark ? 'bg-yellow-800/50' : 'bg-yellow-100'
              }`}>
              <AlertCircle size={14} color="#f59e0b" />
              <Text
                className={`ml-2 text-xs font-semibold ${
                  isDark ? 'text-yellow-200' : 'text-yellow-800'
                }`}>
                {t.newRequest || 'Permintaan Baru - Perlu Tindakan'}
              </Text>
            </View>
          )}
          <View className="flex-row mb-4">
            <Image
              source={{uri: item.book.image_url}}
              className="w-16 h-24 rounded-lg"
              resizeMode="cover"
            />
            <View className="flex-1 ml-4">
              <Text
                className={`text-base font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}
                numberOfLines={2}>
                {item.book.title}
              </Text>
              <Text
                className={`text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
                numberOfLines={1}>
                {item.book.author}
              </Text>
              <View className="flex-row items-center mb-1">
                <UserIcon size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                <Text
                  className={`text-xs ml-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {item.user.name}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text
                  className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {item.user.email}
                </Text>
              </View>
            </View>
            <Chip
              icon={() =>
                isPending ? (
                  <Clock size={14} color="#f59e0b" />
                ) : item.status === 'approved' ? (
                  <CheckCircle size={14} color="#10b981" />
                ) : (
                  <XCircle size={14} color="#ef4444" />
                )
              }
              style={{
                backgroundColor:
                  isPending
                    ? '#fef3c7'
                    : item.status === 'approved'
                    ? '#d1fae5'
                    : '#fee2e2',
                height: 28,
              }}
              textStyle={{
                fontSize: 11,
                color:
                  isPending
                    ? '#d97706'
                    : item.status === 'approved'
                    ? '#059669'
                    : '#dc2626',
                fontWeight: '600',
              }}>
              {isPending
                ? t.pending || 'Menunggu'
                : item.status === 'approved'
                ? t.approved || 'Disetujui'
                : t.rejected || 'Ditolak'}
            </Chip>
          </View>

          <View className="border-t border-gray-200 pt-3 mt-3">
            <View className="flex-row items-center mb-2">
              <Calendar size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
              <Text
                className={`text-xs ml-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {t.borrowDate || 'Tanggal Pinjam'}: {formatDate(item.borrow_date)}
              </Text>
            </View>
            <View className="flex-row items-center mb-2">
              <Calendar size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
              <Text
                className={`text-xs ml-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {t.dueDate || 'Jatuh Tempo'}: {formatDate(item.due_date)}
              </Text>
            </View>

            {isPending && (
              <View className="flex-row gap-2 mt-4">
                <Button
                  mode="contained"
                  onPress={() => handleApprove(item.id)}
                  className="flex-1 rounded-xl"
                  buttonColor="#10b981"
                  textColor="#fff"
                  icon={() => <CheckCircle size={18} color="#fff" />}>
                  {t.approve || 'Setujui'}
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => handleReject(item.id)}
                  className="flex-1 rounded-xl"
                  textColor="#ef4444"
                  style={{borderColor: '#ef4444'}}
                  icon={() => <XCircle size={18} color="#ef4444" />}>
                  {t.reject || 'Tolak'}
                </Button>
              </View>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const displayBorrowings = filter === 'pending' ? pendingBorrowings : borrowings;

  return (
    <View
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
      style={{backgroundColor: isDark ? '#111827' : '#f9fafb'}}>
      <AnimatedBackground />
      {/* Header */}
      <View
        className={`shadow-md border-b relative z-10 ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
        }`}
        style={{
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          borderBottomColor: isDark ? '#374151' : '#f3f4f6',
          paddingTop: insets.top,
        }}>
        <View className="px-4 py-3">
          <Text
            variant="titleLarge"
            className={`font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {t.approvals || 'Persetujuan Peminjaman'}
          </Text>
          
          {/* Notification Banner for New Requests */}
          {pendingBorrowings.length > 0 && (
            <View
              className={`mb-3 rounded-xl p-3 flex-row items-center ${
                isDark ? 'bg-yellow-900/30 border-yellow-700' : 'bg-yellow-50 border-yellow-200'
              }`}
              style={{
                borderWidth: 1,
                borderColor: isDark ? '#854d0e' : '#fde68a',
              }}>
              <View
                className={`p-2 rounded-lg mr-3 ${
                  isDark ? 'bg-yellow-800/50' : 'bg-yellow-100'
                }`}>
                <Bell size={20} color="#f59e0b" />
              </View>
              <View className="flex-1">
                <Text
                  className={`font-bold text-sm mb-1 ${
                    isDark ? 'text-yellow-200' : 'text-yellow-800'
                  }`}>
                  {t.newRequestNotification || 'Ada Permintaan Baru!'}
                </Text>
                <Text
                  className={`text-xs ${
                    isDark ? 'text-yellow-300' : 'text-yellow-700'
                  }`}>
                  {pendingBorrowings.length} {t.pendingRequest || 'permintaan menunggu persetujuan'}
                </Text>
              </View>
              <View
                className={`px-3 py-1 rounded-full ${
                  isDark ? 'bg-yellow-800' : 'bg-yellow-500'
                }`}>
                <Text className="text-white font-bold text-xs">
                  {pendingBorrowings.length}
                </Text>
              </View>
            </View>
          )}
          
          <View className="flex-row gap-2">
            <Button
              mode={filter === 'pending' ? 'contained' : 'outlined'}
              onPress={() => setFilter('pending')}
              className="flex-1 rounded-xl"
              buttonColor={filter === 'pending' ? '#3b82f6' : undefined}
              textColor={filter === 'pending' ? '#fff' : '#3b82f6'}>
              {t.pending || 'Menunggu'} ({pendingBorrowings.length})
            </Button>
            <Button
              mode={filter === 'all' ? 'contained' : 'outlined'}
              onPress={() => setFilter('all')}
              className="flex-1 rounded-xl"
              buttonColor={filter === 'all' ? '#3b82f6' : undefined}
              textColor={filter === 'all' ? '#fff' : '#3b82f6'}>
              {t.all || 'Semua'} ({borrowings.length})
            </Button>
          </View>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={displayBorrowings}
        renderItem={renderBorrowingCard}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{paddingVertical: 16}}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View className="p-8 items-center">
            <BookOpen size={80} color={isDark ? '#4b5563' : '#d1d5db'} />
            <Text
              className={`mt-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {filter === 'pending'
                ? t.noPendingApprovals || 'Tidak ada permintaan yang menunggu'
                : t.noBorrowings || 'Belum ada peminjaman'}
            </Text>
          </View>
        }
        ListFooterComponent={
          displayBorrowings.length > 0 && displayBorrowings.length < 6 ? (
            <View className="pb-4">
              {Array.from({length: 6 - displayBorrowings.length}).map((_, index) => (
                <Card
                  key={`placeholder-${index}`}
                  className={`mb-4 mx-4 rounded-xl overflow-hidden opacity-30 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
                  style={{
                    elevation: 1,
                    height: 180,
                  }}>
                  <View className="p-4">
                    <View className="flex-row">
                      <View className={`w-16 h-24 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
                      <View className="flex-1 ml-4">
                        <View className={`h-4 rounded mb-2 w-3/4 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
                        <View className={`h-3 rounded mb-2 w-1/2 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
                        <View className={`h-3 rounded w-2/3 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          ) : null
        }
      />
    </View>
  );
}

