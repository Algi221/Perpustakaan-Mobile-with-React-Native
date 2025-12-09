import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  FlatList,
  ScrollView,
  Dimensions,
  Image,
  Animated,
  TouchableOpacity,
  Platform,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AnimatedBackgroundBoxes from '@/components/AnimatedBackgroundBoxes';
import {
  Text,
  Card,
  Surface,
  Chip,
  IconButton,
  Searchbar,
} from 'react-native-paper';
import {useRouter} from 'expo-router';
import {getBooks, getBooksByGenre, searchBooks} from '@/utils/data';
import {Book} from '@/types';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';
import {
  Search,
  Settings,
  ChevronRight,
  X,
} from 'lucide-react-native';

const {width} = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const {isDark} = useTheme();
  const {t} = useLanguage();
  const insets = useSafeAreaInsets();
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [categories, setCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [genreBooksMap, setGenreBooksMap] = useState<Record<string, Book[]>>({});
  const slideRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterBooks();
    // Update search results for dropdown
    const updateSearchResults = async () => {
      if (searchQuery.trim()) {
        const results = await searchBooks(searchQuery);
        setSearchResults(results.slice(0, 5)); // Limit to 5 results
      } else {
        setSearchResults([]);
      }
    };
    updateSearchResults();
  }, [selectedCategory, searchQuery, books]);

  // Auto-scroll slider
  useEffect(() => {
    if (featuredBooks.length > 0 && !searchQuery.trim() && selectedCategory === 'All') {
      const interval = setInterval(() => {
        setCurrentSlideIndex(prev => {
          const next = (prev + 1) % featuredBooks.length;
          slideRef.current?.scrollToIndex({
            index: next,
            animated: true,
          });
          return next;
        });
      }, 4000); // Change slide every 4 seconds

      return () => clearInterval(interval);
    }
  }, [featuredBooks.length, searchQuery, selectedCategory]);

  const loadData = async () => {
    const allBooks = await getBooks();
    setBooks(allBooks);
    
    // Get featured books (first 5 books with available stock)
    const featured = allBooks
      .filter(book => book.available > 0)
      .slice(0, 5);
    setFeaturedBooks(featured);
    
    // Get unique genres
    const uniqueGenres = Array.from(new Set(allBooks.map(book => book.genre))).sort();
    setCategories([t.all, ...uniqueGenres]);
    
    // Pre-load books by genre
    const genreMap: Record<string, Book[]> = {};
    uniqueGenres.forEach(genre => {
      genreMap[genre] = allBooks.filter(book => book.genre === genre);
    });
    genreMap[t.all] = allBooks;
    setGenreBooksMap(genreMap);
  };

  const filterBooks = () => {
    let filtered = books;

    // Filter by category
    if (selectedCategory !== t.all) {
      filtered = genreBooksMap[selectedCategory] || [];
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(book =>
        book.title.toLowerCase().includes(lowerQuery) ||
        book.author.toLowerCase().includes(lowerQuery) ||
        book.genre.toLowerCase().includes(lowerQuery)
      );
    }

    setFilteredBooks(filtered);
  };

  const getFilteredBooks = (genre: string): Book[] => {
    if (genre === t.all) {
      return searchQuery.trim() ? filteredBooks : books;
    }
    
    // Get from pre-loaded genre map
    const genreBooks = genreBooksMap[genre] || [];
    
    if (searchQuery.trim()) {
      return genreBooks.filter(book =>
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return genreBooks;
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSearchQuery(''); // Clear search when category changes
  };

  const renderSliderItem = ({item, index}: {item: Book; index: number}) => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    
    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        style={{
          width,
          transform: [{scale}],
          opacity,
        }}
        className="px-4">
        <Card
          className={`rounded-3xl overflow-hidden shadow-2xl border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
          onPress={() => router.push(`/book/${item.id}`)}
          mode="elevated">
          <View className="relative">
            <Image
              source={{uri: item.image_url}}
              className="w-full h-64"
              resizeMode="cover"
            />
            <View className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
              <View className="bg-blue-500 px-3 py-1 rounded-full self-start mb-3">
                <Text className="text-white text-xs font-bold">{t.featured}</Text>
              </View>
              <Text 
                variant="titleLarge" 
                numberOfLines={2} 
                className="text-white font-bold text-2xl mb-2">
                {item.title}
              </Text>
              <Text 
                variant="bodyMedium" 
                numberOfLines={1} 
                className="text-white/90 text-base mb-3">
                by {item.author}
              </Text>
              <View className="flex-row items-center">
                <View className="bg-green-500 px-3 py-1 rounded-full mr-2">
                  <Text className="text-white text-xs font-semibold">
                    {t.available}
                  </Text>
                </View>
                <Text className="text-white/80 text-xs">
                  {item.available} {t.copiesLeft}
                </Text>
              </View>
            </View>
          </View>
        </Card>
      </Animated.View>
    );
  };

  const renderPaginationDots = () => {
    return (
      <View className="flex-row justify-center items-center mt-4 mb-2">
        {featuredBooks.map((_, index) => {
          const inputRange = [
            (index - 1) * width,
            index * width,
            (index + 1) * width,
          ];
          
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 24, 8],
            extrapolate: 'clamp',
          });
          
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              className="h-2 rounded-full mx-1 bg-blue-500"
              style={{
                width: dotWidth,
                opacity,
              }}
            />
          );
        })}
      </View>
    );
  };

  const renderBookCard = ({item, index}: {item: Book; index?: number}) => {
    const isAvailable = item.available > 0;
    const isHorizontal = index !== undefined && index >= 0;
    return (
      <View className={isHorizontal ? "mr-4" : "mb-4"}>
      <Card
          className={`rounded-2xl overflow-hidden shadow-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} ${isHorizontal ? 'w-40' : 'flex-1'}`}
          style={isHorizontal ? {} : {width: (width - 48) / 2 - 6}}
        onPress={() => router.push(`/book/${item.id}`)}
        mode="elevated">
          <View className="relative">
        <Card.Cover
          source={{uri: item.image_url}}
              className="h-56 rounded-t-2xl"
          resizeMode="cover"
        />
            {!isAvailable && (
              <View className="absolute top-2 right-2 bg-red-500 px-3 py-1 rounded-full">
                <Text className="text-white text-xs font-semibold">Unavailable</Text>
              </View>
            )}
          </View>
          <Card.Content className="p-4">
            <Text variant="titleSmall" numberOfLines={2} className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-base mb-1 leading-5`}>
            {item.title}
          </Text>
            <Text variant="bodySmall" numberOfLines={1} className={`${isDark ? 'text-gray-300' : 'text-gray-500'} text-sm mb-3`}>
            {item.author}
          </Text>
            <View className={`flex-row items-center justify-between ${
              isAvailable 
                ? isDark ? 'bg-green-900/30' : 'bg-green-50'
                : isDark ? 'bg-red-900/30' : 'bg-red-50'
            } px-3 py-2 rounded-lg`}>
              <View className="flex-row items-center">
                <View className={`w-2 h-2 rounded-full mr-2 ${
                  isAvailable ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <Text className={`text-xs font-semibold ${
                  isAvailable 
                    ? isDark ? 'text-green-400' : 'text-green-700'
                    : isDark ? 'text-red-400' : 'text-red-700'
                }`}>
                  {isAvailable ? t.available : t.outOfStock}
                </Text>
              </View>
              <Text className={`${isDark ? 'text-gray-300' : 'text-gray-600'} text-xs font-medium`}>
                {item.available}/{item.stock}
            </Text>
          </View>
        </Card.Content>
      </Card>
      </View>
    );
  };

  const renderCategoryChip = (category: string) => (
    <View
      className={`px-4 py-2 rounded-full border-2 ${
        selectedCategory === category
          ? 'bg-blue-500 border-blue-500'
          : isDark ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'
      }`}
      onTouchEnd={() => handleCategoryChange(category)}>
      <Text
        className={`font-semibold text-sm ${
          selectedCategory === category 
            ? 'text-white' 
            : isDark ? 'text-gray-200' : 'text-gray-700'
        }`}>
        {category === 'All' ? t.all : category}
      </Text>
    </View>
  );

  const renderBookSection = (genre: string) => {
    const sectionBooks = getFilteredBooks(genre);
    if (sectionBooks.length === 0) return null;

    return (
      <View className="mb-6" key={genre}>
        <View className="flex-row justify-between items-center px-4 mb-4">
          <View>
            <Text
              variant="titleLarge"
              className={`font-bold text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {genre}
          </Text>
            <Text
              variant="bodySmall"
              className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {sectionBooks.length} {t.booksAvailable}
            </Text>
          </View>
          <View
            className={`flex-row items-center px-3 py-2 rounded-full ${
              isDark ? 'bg-blue-900/30' : 'bg-blue-50'
            }`}
            style={{backgroundColor: isDark ? 'rgba(30, 58, 138, 0.3)' : '#eff6ff'}}>
            <Text variant="bodyMedium" className="text-blue-600 font-semibold text-sm">
              {t.viewAll}
            </Text>
            <ChevronRight size={14} color="#2563eb" />
          </View>
        </View>
        <FlatList
          data={sectionBooks.slice(0, 10)}
          renderItem={({item, index}) => renderBookCard({item, index})}
          keyExtractor={item => item.id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          className="px-4"
          contentContainerStyle={{gap: 16, paddingRight: 16}}
        />
      </View>
    );
  };

  return (
    <View
      className={`flex-1 ${isDark ? 'bg-black' : 'bg-gray-50'}`}
      style={{backgroundColor: isDark ? '#000000' : '#f9fafb'}}>
      <AnimatedBackgroundBoxes />
      {/* Header */}
      <View
        className={`shadow-md border-b relative z-10 ${
          isDark ? 'bg-black border-gray-800' : 'bg-white border-gray-100'
        }`}
        style={{
          backgroundColor: isDark ? '#000000' : '#ffffff',
          borderBottomColor: isDark ? '#1f2937' : '#f3f4f6',
          paddingTop: insets.top,
        }}>
        <View className="flex-row justify-between items-center px-4 py-3">
          <View className="flex-row items-center flex-1 mr-3">
            <Image
              source={require('@/assets/logo.png')}
              className="w-12 h-12 rounded-xl mr-3"
              resizeMode="contain"
            />
            <View className="flex-1">
              <Text variant="titleMedium" className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold text-base`}>
                {t.perpustakaan}
              </Text>
              <Text variant="bodySmall" className={`${isDark ? 'text-gray-400' : 'text-gray-500'} text-xs`}>
                {t.tarunaBhakti}
            </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-1">
            <IconButton
              icon={() => <Search size={22} color="#3b82f6" />}
              onPress={() => setShowSearch(!showSearch)}
              size={22}
              className="bg-blue-50"
            />
            <IconButton
              icon={() => <Settings size={22} color="#3b82f6" />}
              onPress={() => router.push('/(tabs)/profile')}
              size={22}
              className="bg-blue-50"
            />
          </View>
        </View>
        {/* Search Bar */}
        {showSearch && (
          <View className="px-4 pb-3 relative z-50">
            <View
              className={`rounded-xl border ${
                isDark ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'
              }`}
              style={{
                backgroundColor: isDark ? '#111827' : '#f9fafb',
                borderColor: isDark ? '#374151' : '#e5e7eb',
              }}>
            <Searchbar
                placeholder={t.searchBooks}
              onChangeText={setSearchQuery}
              value={searchQuery}
                className="bg-transparent rounded-xl h-12"
                icon={() => <Search size={20} color={isDark ? '#9ca3af' : '#6b7280'} />}
              clearIcon={() => (
                <IconButton
                    icon={() => <X size={18} color={isDark ? '#9ca3af' : '#6b7280'} />}
                  onPress={() => {
                    setSearchQuery('');
                      setSearchResults([]);
                    setShowSearch(false);
                  }}
                    size={18}
                />
              )}
            />
          </View>
            
            {/* Search Dropdown */}
            {searchQuery.trim() && searchResults.length > 0 && (
              <View
                className="absolute top-full left-4 right-4 mt-2 rounded-xl overflow-hidden"
                style={{
                  backgroundColor: isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.85)',
                  maxHeight: 300,
                  shadowColor: '#000',
                  shadowOffset: {width: 0, height: 4},
                  shadowOpacity: 0.2,
                  shadowRadius: 8,
                  elevation: 8,
                  backdropFilter: 'blur(10px)',
                }}>
                <FlatList
                  data={searchResults}
                  keyExtractor={item => `search-${item.id}`}
                  renderItem={({item}) => (
                    <TouchableOpacity
                      onPress={() => {
                        router.push(`/book/${item.id}`);
                        setSearchQuery('');
                        setSearchResults([]);
                        setShowSearch(false);
                      }}
                      className={`px-4 py-3 border-b ${
                        isDark ? 'border-gray-700' : 'border-gray-200'
                      }`}
                      style={{
                        borderBottomWidth: 1,
                        borderBottomColor: isDark ? '#374151' : '#e5e7eb',
                      }}>
                      <View className="flex-row items-center">
                        <Image
                          source={{uri: item.image_url}}
                          className="w-12 h-16 rounded-lg mr-3"
                          resizeMode="cover"
                        />
                        <View className="flex-1">
                          <Text
                            variant="bodyMedium"
                            numberOfLines={1}
                            className={`font-semibold mb-1 ${
                              isDark ? 'text-white' : 'text-gray-900'
                            }`}>
                            {item.title}
                          </Text>
                          <Text
                            variant="bodySmall"
                            numberOfLines={1}
                            className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                            {item.author}
                          </Text>
                          <View className="flex-row items-center mt-1">
                            <View
                              className={`px-2 py-0.5 rounded ${
                                isDark ? 'bg-blue-900/50' : 'bg-blue-50'
                              }`}>
                              <Text
                                className={`text-xs ${
                                  isDark ? 'text-blue-300' : 'text-blue-700'
                                }`}>
                                {item.genre}
          </Text>
        </View>
                            {item.available > 0 && (
                              <View
                                className={`ml-2 px-2 py-0.5 rounded ${
                                  isDark ? 'bg-green-900/50' : 'bg-green-50'
                                }`}>
                                <Text
                                  className={`text-xs ${
                                    isDark ? 'text-green-300' : 'text-green-700'
                                  }`}>
                                  {t.available}
              </Text>
                              </View>
                            )}
                          </View>
                        </View>
                        <ChevronRight
                          size={18}
                          color={isDark ? '#9ca3af' : '#6b7280'}
                        />
                      </View>
                    </TouchableOpacity>
                  )}
                  nestedScrollEnabled
                />
              </View>
            )}
          </View>
        )}
                </View>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Featured Books Slider */}
        {!searchQuery.trim() && selectedCategory === 'All' && featuredBooks.length > 0 && (
          <View className="mb-6">
            <FlatList
              ref={slideRef}
              data={featuredBooks}
              renderItem={renderSliderItem}
              keyExtractor={item => `slider-${item.id}`}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={Animated.event(
                [{nativeEvent: {contentOffset: {x: scrollX}}}],
                {
                  useNativeDriver: false,
                  listener: (event: any) => {
                    const slideIndex = Math.round(
                      event.nativeEvent.contentOffset.x / width
                    );
                    setCurrentSlideIndex(slideIndex);
                  },
                }
              )}
              scrollEventThrottle={16}
              getItemLayout={(_, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
            />
            {renderPaginationDots()}
        </View>
        )}

        {/* Categories */}
        <View
          className={`px-4 py-5 mb-4 shadow-sm ${
            isDark ? 'bg-black' : 'bg-white'
          }`}
          style={{backgroundColor: isDark ? '#000000' : '#ffffff'}}>
          <Text variant="titleMedium" className={`${isDark ? 'text-white' : 'text-gray-900'} font-bold mb-4 text-lg`}>
            {t.categories}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{gap: 10, paddingRight: 16}}>
            {categories.map(category => (
              <View key={category}>
                {renderCategoryChip(category)}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Book Sections - Show filtered books if search or category selected */}
        {searchQuery.trim() || selectedCategory !== 'All' ? (
          <View className="mb-6 px-4">
            <View className="mb-4">
              <Text variant="titleLarge" className="font-bold text-gray-900 text-xl mb-1">
                {searchQuery.trim() ? `Search Results` : selectedCategory}
              </Text>
              {searchQuery.trim() && (
                <Text variant="bodySmall" className="text-gray-500 text-sm">
                  Found {filteredBooks.length} book{filteredBooks.length !== 1 ? 's' : ''} for "{searchQuery}"
                </Text>
              )}
            </View>
            {filteredBooks.length > 0 ? (
              <FlatList
                data={filteredBooks}
                renderItem={({item}) => renderBookCard({item})}
                keyExtractor={item => item.id.toString()}
                numColumns={2}
                columnWrapperStyle={{justifyContent: 'space-between', gap: 12}}
                contentContainerStyle={{gap: 12, paddingBottom: 16}}
                scrollEnabled={false}
              />
            ) : (
              <View className="py-16 items-center bg-white rounded-2xl border border-gray-200">
                <Text variant="bodyLarge" className="text-gray-500 text-center mb-2">
                  No books found
                </Text>
                <Text variant="bodySmall" className="text-gray-400 text-center text-sm">
                  Try adjusting your search or filter
                </Text>
              </View>
            )}
          </View>
        ) : (
          categories
            .filter(cat => cat !== 'All')
            .map(category => renderBookSection(category))
        )}
      </ScrollView>
    </View>
  );
}

