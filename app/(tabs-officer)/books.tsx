import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Surface,
  Chip,
  IconButton,
  Searchbar,
  FAB,
  Menu,
} from 'react-native-paper';
import {useRouter, useFocusEffect} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getBooks, searchBooks} from '@/utils/data';
import {storage} from '@/utils/storage';
import {Book} from '@/types';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  BookOpen,
} from 'lucide-react-native';
import AnimatedBackground from '@/components/AnimatedBackground';

export default function OfficerBooksScreen() {
  const router = useRouter();
  const {isDark} = useTheme();
  const {t} = useLanguage();
  const insets = useSafeAreaInsets();
  const [books, setBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadBooks();
      
      // Real-time polling: refresh every 5 seconds when screen is focused
      const interval = setInterval(() => {
        loadBooks();
      }, 5000);
      
      return () => clearInterval(interval);
    }, []),
  );

  useEffect(() => {
    filterBooks();
  }, [searchQuery, books]);

  const loadBooks = async () => {
    // Use getBooks which merges JSON and storage data
    const allBooks = await getBooks();
    setBooks(allBooks);
  };

  const filterBooks = async () => {
    if (searchQuery.trim()) {
      const filtered = await searchBooks(searchQuery);
      setFilteredBooks(filtered);
    } else {
      setFilteredBooks(books);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBooks();
    setRefreshing(false);
  };

  const handleDeleteBook = async (bookId: number) => {
    Alert.alert(
      t.deleteBook || 'Hapus Buku',
      t.deleteBookConfirm || 'Apakah Anda yakin ingin menghapus buku ini?',
      [
        {text: t.cancel || 'Batal', style: 'cancel'},
        {
          text: t.delete || 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await storage.deleteBook(bookId);
              await loadBooks();
              Alert.alert(t.success || 'Berhasil', t.bookDeleted || 'Buku berhasil dihapus');
            } catch (error) {
              Alert.alert(t.error || 'Error', t.failedToDeleteBook || 'Gagal menghapus buku');
            }
          },
        },
      ],
    );
    setMenuVisible(null);
  };

  const renderBookCard = ({item}: {item: Book}) => (
    <Card
      className={`mb-4 mx-4 rounded-xl overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}
      mode="elevated"
      style={{
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      }}>
      <View className="flex-row p-4">
        <TouchableOpacity
          onPress={() => router.push(`/book/${item.id}`)}
          className="flex-1">
          <Image
            source={{uri: item.image_url}}
            className="w-20 h-28 rounded-lg"
            resizeMode="cover"
          />
        </TouchableOpacity>
        <View className="flex-1 ml-4 justify-between">
          <View>
            <Text
              className={`text-base font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}
              numberOfLines={2}>
              {item.title}
            </Text>
            <Text
              className={`text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
              numberOfLines={1}>
              {item.author}
            </Text>
            <View className="flex-row items-center gap-2 mb-2">
              <Chip
                style={{
                  backgroundColor: isDark ? '#1e3a8a' : '#dbeafe',
                  height: 24,
                }}
                textStyle={{
                  fontSize: 10,
                  color: isDark ? '#60a5fa' : '#3b82f6',
                }}>
                {item.genre}
              </Chip>
              <View className={`px-2 py-1 rounded ${
                item.available > 0
                  ? isDark ? 'bg-green-900/50' : 'bg-green-50'
                  : isDark ? 'bg-red-900/50' : 'bg-red-50'
              }`}>
                <Text
                  className={`text-xs font-semibold ${
                    item.available > 0
                      ? isDark ? 'text-green-300' : 'text-green-700'
                      : 'text-red-700'
                  }`}>
                  {item.available}/{item.stock}
                </Text>
              </View>
            </View>
          </View>
          <View className="flex-row items-center gap-2 mt-2">
            <TouchableOpacity
              onPress={() => router.push(`/officer/book/${item.id}/edit`)}
              className={`flex-1 px-3 py-2 rounded-lg ${
                isDark ? 'bg-blue-900/50' : 'bg-blue-50'
              }`}>
              <View className="flex-row items-center justify-center">
                <Edit size={16} color={isDark ? '#60a5fa' : '#3b82f6'} />
                <Text
                  className={`ml-2 text-xs font-semibold ${
                    isDark ? 'text-blue-300' : 'text-blue-700'
                  }`}>
                  {t.edit || 'Edit'}
                </Text>
              </View>
            </TouchableOpacity>
            <Menu
              visible={menuVisible === item.id}
              onDismiss={() => setMenuVisible(null)}
              anchor={
                <IconButton
                  icon={() => <MoreVertical size={20} color={isDark ? '#9ca3af' : '#6b7280'} />}
                  onPress={() => setMenuVisible(item.id)}
                  size={20}
                />
              }>
              <Menu.Item
                onPress={() => {
                  router.push(`/officer/book/${item.id}/edit`);
                  setMenuVisible(null);
                }}
                title={t.edit || 'Edit'}
                leadingIcon={() => <Edit size={20} color="#3b82f6" />}
              />
              <Menu.Item
                onPress={() => handleDeleteBook(item.id)}
                title={t.delete || 'Hapus'}
                leadingIcon={() => <Trash2 size={20} color="#ef4444" />}
                titleStyle={{color: '#ef4444'}}
              />
            </Menu>
          </View>
        </View>
      </View>
    </Card>
  );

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
        <View className="flex-row justify-between items-center px-4 py-3">
          <View>
            <Text
              variant="titleLarge"
              className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {t.manageBooks || 'Kelola Buku'}
            </Text>
            <Text
              variant="bodySmall"
              className={isDark ? 'text-gray-400' : 'text-gray-600'}>
              {books.length} {t.totalBooks || 'total buku'}
            </Text>
          </View>
          <IconButton
            icon={() => <Plus size={24} color="#3b82f6" />}
            onPress={() => router.push('/officer/book/new')}
            size={24}
            className="bg-blue-50"
          />
        </View>
      </View>

      {/* Search Bar */}
      <View className="px-4 py-3">
        <View
          className={`rounded-xl border ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}
          style={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            borderColor: isDark ? '#374151' : '#e5e7eb',
          }}>
          <Searchbar
            placeholder={t.searchBooks || 'Cari buku...'}
            onChangeText={setSearchQuery}
            value={searchQuery}
            className="bg-transparent rounded-xl h-12"
            icon={() => <Search size={20} color={isDark ? '#9ca3af' : '#6b7280'} />}
          />
        </View>
      </View>

      {/* Books List */}
      <FlatList
        data={filteredBooks}
        renderItem={renderBookCard}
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
              {t.noBooksFound || 'Tidak ada buku ditemukan'}
            </Text>
          </View>
        }
      />

      {/* FAB Add Book */}
      <FAB
        icon={() => <Plus size={24} color="#fff" />}
        style={{
          position: 'absolute',
          right: 16,
          bottom: 80,
          backgroundColor: '#3b82f6',
        }}
        onPress={() => router.push('/officer/book/new')}
      />
    </View>
  );
}

