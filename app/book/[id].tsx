import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  Platform,
} from "react-native";
import {
  Text,
  Button,
  Portal,
  Modal,
  TextInput,
  Surface,
} from "react-native-paper";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getBookById, getBooksByGenre } from "@/utils/data";
import { storage } from "@/utils/storage";
import { Book } from "@/types";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Heart,
  Calendar,
  BookOpen,
  Tag,
  Clock,
  ArrowLeft,
  Share2,
  Bookmark,
  ChevronRight,
  Info,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import DatePicker from "@/components/DatePicker";

const { width } = Dimensions.get("window");

export default function BookDetailScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = parseInt(id || "0", 10);
  const [book, setBook] = useState<Book | undefined>(undefined);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  );
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [isBorrowed, setIsBorrowed] = useState(false);
  const [canBorrow, setCanBorrow] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    loadBook();
  }, [bookId]);

  useEffect(() => {
    if (book) {
      checkFavorite();
      checkBorrowStatus();
      loadRecommendedBooks();
    }
  }, [book]);

  const loadBook = async () => {
    const bookData = await getBookById(bookId);
    setBook(bookData);
  };

  const checkFavorite = async () => {
    const favorites = await storage.getFavorites();
    setIsFavorite(favorites.includes(bookId));
  };

  const checkBorrowStatus = async () => {
    if (!book) return;
    const borrowings = await storage.getBorrowings();
    const user = await storage.getUser();
    if (!user) {
      setCanBorrow(false);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pending = borrowings.find(
      (b) =>
        b.book_id === book.id &&
        b.user_id === user.id &&
        b.status === "pending",
    );
    if (pending) {
      setIsPending(true);
      setCanBorrow(false);
      return;
    }

    const active = borrowings.find(
      (b) =>
        b.book_id === book.id &&
        b.user_id === user.id &&
        (b.status === "borrowed" || b.status === "approved") &&
        new Date(b.due_date) >= today,
    );
    if (active) {
      setIsBorrowed(true);
      setCanBorrow(false);
      return;
    }

    // Check availability based on total stock and active borrowings
    const totalActiveBorrowings = borrowings.filter(
      (b) =>
        b.book_id === book.id &&
        (b.status === "borrowed" || b.status === "approved") &&
        new Date(b.due_date) >= today,
    );

    setCanBorrow(totalActiveBorrowings.length < book.stock);
  };

  const loadRecommendedBooks = async () => {
    if (!book) return;
    const sameGenre = await getBooksByGenre(book.genre);
    const filtered = sameGenre.filter((b) => b.id !== book.id);
    const shuffled = filtered.sort(() => 0.5 - Math.random());
    setRecommendedBooks(shuffled.slice(0, 4));
  };

  const toggleFavorite = async () => {
    if (isFavorite) {
      await storage.removeFavorite(bookId);
      setIsFavorite(false);
      Alert.alert(t.success || "Berhasil", "Buku dihapus dari favorit");
    } else {
      await storage.addFavorite(bookId);
      setIsFavorite(true);
      Alert.alert(t.success || "Berhasil", "Buku ditambahkan ke favorit");
    }
  };

  const handleBorrowSubmit = async () => {
    if (!book) return;
    setLoading(true);
    try {
      const user = await storage.getUser();
      if (!user) return;

      const newBorrowing = {
        id: Date.now(),
        user_id: user.id,
        book_id: book.id,
        borrow_date: new Date().toISOString().split("T")[0],
        due_date: returnDate.toISOString().split("T")[0],
        status: "pending",
      };

      await storage.addBorrowing(newBorrowing);
      setShowBorrowModal(false);
      Alert.alert(
        t.requestSubmitted || "Permintaan Dikirim",
        t.waitingForApproval || "Permintaan peminjaman sedang diproses",
      );
      await checkBorrowStatus();
    } catch (error) {
      Alert.alert("Error", "Gagal meminjam buku");
    } finally {
      setLoading(false);
    }
  };

  if (!book) return null;

  return (
    <View className={`flex-1 ${isDark ? "bg-slate-950" : "bg-slate-50"}`}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Hero Image Section */}
        <View style={{ height: 450 }}>
          <ImageBackground
            source={{ uri: book.image_url }}
            className="w-full h-full"
            style={{ backgroundColor: isDark ? "#020617" : "#f8fafc" }}
          >
            {/* Watermark/Background Text */}
            <View className="absolute top-10 left-0 right-0 items-center opacity-10">
              <Text
                className={`text-6xl font-black text-center ${isDark ? "text-white" : "text-black"}`}
                numberOfLines={2}
              >
                {book.title}
              </Text>
            </View>

            <LinearGradient
              colors={[
                "rgba(0,0,0,0.4)",
                "transparent",
                isDark ? "#020617" : "#f8fafc",
              ]}
              className="absolute inset-0"
            />
            {/* Header Controls */}
            <View className="flex-row justify-between items-center px-6 mt-12">
              <TouchableOpacity
                onPress={() => router.back()}
                className="p-3 rounded-2xl bg-black/30 backdrop-blur-md"
              >
                <ArrowLeft size={24} color="#fff" />
              </TouchableOpacity>
              <View className="flex-row gap-3">
                <TouchableOpacity className="p-3 rounded-2xl bg-black/30 backdrop-blur-md">
                  <Share2 size={24} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={toggleFavorite}
                  className="p-3 rounded-2xl bg-black/30 backdrop-blur-md"
                >
                  <Heart
                    size={24}
                    color={isFavorite ? "#f43f5e" : "#fff"}
                    fill={isFavorite ? "#f43f5e" : "none"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Book Poster Floating */}
            <View className="absolute bottom-10 left-0 right-0 items-center">
              <Surface
                elevation={5}
                className="rounded-3xl overflow-hidden shadow-2xl"
                style={{ borderRadius: 24 }}
              >
                <Image source={{ uri: book.image_url }} className="w-52 h-72" />
              </Surface>
            </View>
          </ImageBackground>
        </View>

        {/* Content Section */}
        <View className="px-8 mt-4">
          <View className="items-center mb-10">
            <Text
              className={`text-3xl font-bold text-center ${isDark ? "text-white" : "text-slate-900"}`}
            >
              {book.title}
            </Text>
            <Text
              className={`text-lg font-medium mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}
            >
              {book.author}
            </Text>
            <View className="flex-row mt-5 gap-3">
              <View
                className={`px-5 py-2 rounded-full ${isDark ? "bg-slate-800" : "bg-white shadow-sm border border-slate-100"}`}
              >
                <Text
                  className={`text-xs font-bold ${isDark ? "text-slate-300" : "text-slate-600"}`}
                >
                  {book.genre.toUpperCase()}
                </Text>
              </View>
              <View
                className={`px-5 py-2 rounded-full ${isDark ? "bg-slate-800" : "bg-white shadow-sm border border-slate-100"}`}
              >
                <Text
                  className={`text-xs font-bold ${isDark ? "text-slate-300" : "text-slate-600"}`}
                >
                  {book.published_year}
                </Text>
              </View>
            </View>
          </View>

          {/* Stats Row */}
          <View
            className={`flex-row justify-around mb-10 p-6 rounded-[32px] ${isDark ? "bg-indigo-500/10 border border-indigo-500/20" : "bg-indigo-50 border border-indigo-100"}`}
          >
            <View className="items-center">
              <View
                className={`p-2 rounded-xl ${isDark ? "bg-indigo-500/20" : "bg-white"}`}
              >
                <BookOpen size={22} color="#6366f1" />
              </View>
              <Text className="text-[10px] mt-2 font-black text-slate-400 tracking-wider">
                HALAMAN
              </Text>
              <Text
                className={`text-lg font-black ${isDark ? "text-white" : "text-slate-900"}`}
              >
                328
              </Text>
            </View>
            <View
              className={`w-[1px] ${isDark ? "bg-indigo-500/20" : "bg-indigo-200"}`}
            />
            <View className="items-center">
              <View
                className={`p-2 rounded-xl ${isDark ? "bg-indigo-500/20" : "bg-white"}`}
              >
                <Clock size={22} color="#6366f1" />
              </View>
              <Text className="text-[10px] mt-2 font-black text-slate-400 tracking-wider">
                DURASI
              </Text>
              <Text
                className={`text-lg font-black ${isDark ? "text-white" : "text-slate-900"}`}
              >
                14 HARI
              </Text>
            </View>
            <View
              className={`w-[1px] ${isDark ? "bg-indigo-500/20" : "bg-indigo-200"}`}
            />
            <View className="items-center">
              <View
                className={`p-2 rounded-xl ${isDark ? "bg-indigo-500/20" : "bg-white"}`}
              >
                <Bookmark size={22} color="#6366f1" />
              </View>
              <Text className="text-[10px] mt-2 font-black text-slate-400 tracking-wider">
                STOK
              </Text>
              <Text
                className={`text-lg font-black ${isDark ? "text-white" : "text-slate-900"}`}
              >
                {book.available}/{book.stock}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View className="mb-10">
            <Text
              className={`text-xl font-black mb-4 ${isDark ? "text-white" : "text-slate-900"}`}
            >
              {t.description || "Deskripsi"}
            </Text>
            <Text
              className={`text-base leading-7 ${isDark ? "text-slate-400" : "text-slate-600"}`}
            >
              {book.description}
            </Text>
          </View>

          {/* Additional Info Section */}
          <Surface
            className={`p-6 rounded-[32px] mb-10 ${isDark ? "bg-slate-900" : "bg-white border border-slate-100"}`}
            elevation={0}
          >
            <View className="flex-row items-center justify-between py-3 border-b border-slate-700/5">
              <Text
                className={`font-bold ${isDark ? "text-slate-500" : "text-slate-400"}`}
              >
                ISBN
              </Text>
              <Text
                className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}
              >
                {book.isbn}
              </Text>
            </View>
            <View className="flex-row items-center justify-between py-3 border-b border-slate-700/5">
              <Text
                className={`font-bold ${isDark ? "text-slate-500" : "text-slate-400"}`}
              >
                {t.publisher || "Penerbit"}
              </Text>
              <Text
                className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}
              >
                {book.publisher}
              </Text>
            </View>
            <View className="flex-row items-center justify-between py-3">
              <View className="flex-row items-center">
                <Info size={16} color="#6366f1" />
                <Text
                  className={`ml-2 font-bold ${isDark ? "text-slate-500" : "text-slate-400"}`}
                >
                  Bahasa
                </Text>
              </View>
              <Text
                className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}
              >
                Indonesia
              </Text>
            </View>
          </Surface>

          {/* Recommended Section */}
          {recommendedBooks.length > 0 && (
            <View>
              <View className="flex-row justify-between items-center mb-6">
                <Text
                  className={`text-xl font-black ${isDark ? "text-white" : "text-slate-900"}`}
                >
                  Mungkin Kamu Suka
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 16 }}
              >
                {recommendedBooks.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => router.push(`/book/${item.id}`)}
                    className="w-36"
                  >
                    <Image
                      source={{ uri: item.image_url }}
                      className="w-36 h-52 rounded-3xl"
                    />
                    <Text
                      className={`mt-3 font-bold text-sm ${isDark ? "text-white" : "text-slate-900"}`}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text
                      className={`text-xs mt-1 ${isDark ? "text-slate-500" : "text-slate-400"}`}
                      numberOfLines={1}
                    >
                      {item.author}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="absolute bottom-0 left-0 right-0 px-6 pb-10 pt-4">
        <BlurView
          intensity={Platform.OS === "ios" ? 80 : 100}
          tint={isDark ? "dark" : "light"}
          className="rounded-[40px] overflow-hidden border border-white/20"
        >
          <View className="px-6 py-4 flex-row items-center justify-between">
            <View>
              <Text
                className={`text-[10px] uppercase font-black tracking-widest ${isDark ? "text-slate-500" : "text-slate-400"}`}
              >
                STATUS
              </Text>
              <Text
                className={`text-lg font-black ${book.available > 0 ? "text-green-500" : "text-red-500"}`}
              >
                {book.available > 0 ? "Tersedia" : "Penuh"}
              </Text>
            </View>
            <TouchableOpacity
              disabled={!canBorrow || loading || isPending || isBorrowed}
              onPress={() => setShowBorrowModal(true)}
              style={{ borderRadius: 24 }}
              className={`px-8 py-4 ${
                isPending || isBorrowed || !canBorrow
                  ? "bg-slate-500/20"
                  : "bg-indigo-600 shadow-xl shadow-indigo-600/30"
              }`}
            >
              <Text
                className={`font-black text-lg ${
                  isPending || isBorrowed || !canBorrow
                    ? isDark
                      ? "text-slate-500"
                      : "text-slate-400"
                    : "text-white"
                }`}
              >
                {isPending
                  ? "Menunggu..."
                  : isBorrowed
                    ? "Sedang Dipinjam"
                    : !canBorrow
                      ? "Habis"
                      : "Pinjam Sekarang"}
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>

      {/* Borrow Modal */}
      <Portal>
        <Modal
          visible={showBorrowModal}
          onDismiss={() => setShowBorrowModal(false)}
          contentContainerStyle={{
            margin: 20,
            borderRadius: 40,
            overflow: "hidden",
            backgroundColor: isDark ? "#1e1b4b" : "white",
          }}
        >
          <LinearGradient
            colors={
              isDark
                ? ["#1e1b4b", "#312e81", "#1e293b"]
                : ["#ffffff", "#f8fafc", "#ffffff"]
            }
            className="p-8"
          >
            {/* Header */}
            <View className="items-center mb-8">
              <View
                className={`w-20 h-20 rounded-full items-center justify-center mb-4 ${isDark ? "bg-indigo-500/20" : "bg-indigo-50"}`}
              >
                <BookOpen size={40} color="#6366f1" />
              </View>
              <Text
                className={`text-3xl font-black text-center ${isDark ? "text-white" : "text-slate-900"}`}
              >
                Pinjam Buku
              </Text>
              <Text
                className={`text-center mt-3 text-base leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}
              >
                Pastikan kamu mengembalikan buku tepat waktu agar tidak terkena
                denda
              </Text>
            </View>

            {/* Book Info Card */}
            <Surface
              elevation={0}
              className={`p-5 rounded-3xl mb-8 ${isDark ? "bg-white/5" : "bg-slate-50"}`}
            >
              <View className="flex-row items-center">
                <Image
                  source={{ uri: book.image_url }}
                  className="w-16 h-24 rounded-xl"
                />
                <View className="ml-4 flex-1">
                  <Text
                    className={`font-black text-base ${isDark ? "text-white" : "text-slate-900"}`}
                    numberOfLines={2}
                  >
                    {book.title}
                  </Text>
                  <Text
                    className={`text-sm mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}
                  >
                    {book.author}
                  </Text>
                </View>
              </View>
            </Surface>

            {/* Date Selection */}
            <View className="mb-10">
              <Text
                className={`text-[10px] font-black uppercase mb-3 tracking-widest ${isDark ? "text-slate-500" : "text-slate-400"}`}
              >
                📅 TANGGAL PENGEMBALIAN
              </Text>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                className={`p-5 rounded-3xl border-2 ${isDark ? "bg-white/5 border-indigo-500/30" : "bg-white border-indigo-100"}`}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View className="p-2 rounded-xl bg-indigo-500/10">
                      <Calendar size={24} color="#6366f1" />
                    </View>
                    <View className="ml-4 flex-1">
                      <Text
                        className={`text-lg font-black ${isDark ? "text-white" : "text-slate-900"}`}
                      >
                        {returnDate.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </Text>
                      <Text className="text-xs text-slate-500 mt-0.5">
                        Ketuk untuk mengubah tanggal
                      </Text>
                    </View>
                  </View>
                  <ChevronRight size={20} color="#6366f1" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View className="gap-3">
              <TouchableOpacity
                onPress={handleBorrowSubmit}
                disabled={loading}
                className="overflow-hidden rounded-3xl shadow-xl shadow-indigo-600/30"
              >
                <LinearGradient
                  colors={["#4f46e5", "#6366f1", "#8b5cf6"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="py-5 items-center"
                >
                  <Text className="text-white text-center font-black text-lg">
                    {loading ? "Memproses..." : "Konfirmasi Peminjaman"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowBorrowModal(false)}
                className={`py-5 rounded-3xl ${isDark ? "bg-white/5" : "bg-slate-100"}`}
              >
                <Text
                  className={`text-center font-black ${isDark ? "text-slate-400" : "text-slate-600"}`}
                >
                  Batal
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Modal>
      </Portal>

      {/* Date Picker */}
      <DatePicker
        visible={showDatePicker}
        onDismiss={() => setShowDatePicker(false)}
        value={returnDate}
        onChange={(date) => {
          setReturnDate(date);
          setShowDatePicker(false);
        }}
        minimumDate={new Date(Date.now() + 24 * 60 * 60 * 1000)}
        maximumDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
      />
    </View>
  );
}
