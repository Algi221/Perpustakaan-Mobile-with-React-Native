import React, {useState, useEffect} from 'react';
import {
  View,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
} from 'react-native-paper';
import {useRouter, useLocalSearchParams} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getBookById} from '@/utils/data';
import {storage} from '@/utils/storage';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';
import {ArrowLeft, Save} from 'lucide-react-native';
import {Book} from '@/types';

export default function EditBookScreen() {
  const router = useRouter();
  const {isDark} = useTheme();
  const {t} = useLanguage();
  const insets = useSafeAreaInsets();
  const {id} = useLocalSearchParams<{id: string}>();
  const bookId = parseInt(id || '0', 10);
  const [loading, setLoading] = useState(false);
  const [book, setBook] = useState<Book | undefined>(undefined);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: '',
    description: '',
    image_url: '',
    stock: '',
    available: '',
    published_year: '',
    publisher: '',
  });

  useEffect(() => {
    loadBook();
  }, [bookId]);

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        genre: book.genre,
        description: book.description,
        image_url: book.image_url,
        stock: book.stock.toString(),
        available: book.available.toString(),
        published_year: book.published_year.toString(),
        publisher: book.publisher,
      });
    }
  }, [book]);

  const loadBook = async () => {
    const bookData = await getBookById(bookId);
    setBook(bookData);
  };

  if (!book) {
    return (
      <View
        className={`flex-1 justify-center items-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
        style={{backgroundColor: isDark ? '#111827' : '#f9fafb'}}>
        <Text
          variant="bodyLarge"
          className={isDark ? 'text-red-400' : 'text-red-600'}>
          {t.bookNotFound || 'Buku tidak ditemukan'}
        </Text>
      </View>
    );
  }

  const handleSave = async () => {
    if (
      !formData.title ||
      !formData.author ||
      !formData.isbn ||
      !formData.genre ||
      !formData.stock ||
      !formData.available ||
      !formData.published_year ||
      !formData.publisher
    ) {
      Alert.alert(t.error || 'Error', t.fillAllFields || 'Semua field wajib diisi');
      return;
    }

    if (parseInt(formData.available) > parseInt(formData.stock)) {
      Alert.alert(
        t.error || 'Error',
        t.availableCannotExceedStock || 'Jumlah tersedia tidak boleh melebihi stok',
      );
      return;
    }

    setLoading(true);
    try {
      const updates = {
        title: formData.title,
        author: formData.author,
        isbn: formData.isbn,
        genre: formData.genre,
        description: formData.description || '',
        image_url: formData.image_url || book.image_url,
        stock: parseInt(formData.stock),
        available: parseInt(formData.available),
        published_year: parseInt(formData.published_year),
        publisher: formData.publisher,
      };
      
      await storage.updateBook(bookId, updates);
      Alert.alert(t.success || 'Berhasil', t.bookUpdated || 'Buku berhasil diperbarui', [
        {
          text: t.ok || 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(t.error || 'Error', t.failedToUpdateBook || 'Gagal memperbarui buku');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
      style={{backgroundColor: isDark ? '#111827' : '#f9fafb'}}>
      {/* Header */}
      <View
        className={`flex-row items-center px-4 py-3 border-b ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
        }`}
        style={{
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          paddingTop: insets.top + 8,
        }}>
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <ArrowLeft size={24} color={isDark ? '#ffffff' : '#000000'} />
        </TouchableOpacity>
        <Text
          variant="titleLarge"
          className={`flex-1 font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {t.editBook || 'Edit Buku'}
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Book Image URL */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.bookImageUrl || 'URL Gambar Buku'}
            </Text>
            <TextInput
              mode="outlined"
              value={formData.image_url}
              onChangeText={text => setFormData({...formData, image_url: text})}
              placeholder="https://example.com/image.jpg"
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
            {formData.image_url && (
              <Image
                source={{uri: formData.image_url}}
                className="w-full h-48 rounded-lg mt-2"
                resizeMode="cover"
              />
            )}
          </View>

          {/* Title */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.bookTitle || 'Judul Buku'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.title}
              onChangeText={text => setFormData({...formData, title: text})}
              placeholder={t.bookTitle || 'Judul Buku'}
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Author */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.author || 'Penulis'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.author}
              onChangeText={text => setFormData({...formData, author: text})}
              placeholder={t.author || 'Penulis'}
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* ISBN */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              ISBN *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.isbn}
              onChangeText={text => setFormData({...formData, isbn: text})}
              placeholder="ISBN"
              keyboardType="numeric"
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Genre */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.genre || 'Genre'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.genre}
              onChangeText={text => setFormData({...formData, genre: text})}
              placeholder={t.genre || 'Genre'}
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Publisher */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.publisher || 'Penerbit'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.publisher}
              onChangeText={text => setFormData({...formData, publisher: text})}
              placeholder={t.publisher || 'Penerbit'}
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Published Year */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.publishedYear || 'Tahun Terbit'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.published_year}
              onChangeText={text => setFormData({...formData, published_year: text})}
              placeholder={t.publishedYear || 'Tahun Terbit'}
              keyboardType="numeric"
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Stock */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.stock || 'Stok'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.stock}
              onChangeText={text => setFormData({...formData, stock: text})}
              placeholder={t.stock || 'Stok'}
              keyboardType="numeric"
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Available */}
          <View className="mb-4">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.available || 'Tersedia'} *
            </Text>
            <TextInput
              mode="outlined"
              value={formData.available}
              onChangeText={text => setFormData({...formData, available: text})}
              placeholder={t.available || 'Tersedia'}
              keyboardType="numeric"
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          {/* Description */}
          <View className="mb-6">
            <Text
              variant="bodyMedium"
              className={`font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {t.description || 'Deskripsi'}
            </Text>
            <TextInput
              mode="outlined"
              value={formData.description}
              onChangeText={text => setFormData({...formData, description: text})}
              placeholder={t.description || 'Deskripsi buku'}
              multiline
              numberOfLines={4}
              style={{
                backgroundColor: isDark ? '#374151' : 'white',
                minHeight: 100,
              }}
              textColor={isDark ? '#ffffff' : '#000000'}
              outlineColor={isDark ? '#4b5563' : undefined}
              activeOutlineColor={isDark ? '#60a5fa' : undefined}
            />
          </View>

          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            className="rounded-xl py-2 mb-6"
            buttonColor="#3b82f6"
            textColor="#fff"
            icon={() => <Save size={20} color="#fff" />}>
            {t.save || 'Simpan'}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}

