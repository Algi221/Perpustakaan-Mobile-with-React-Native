# Perpustakaan Mobile App 📚

Aplikasi mobile perpustakaan modern yang dibangun dengan **React Native Expo** untuk mengelola sistem perpustakaan digital. Aplikasi ini mendukung multi-role (Siswa, Umum, dan Petugas) dengan fitur lengkap untuk manajemen buku, peminjaman, dan persetujuan.

## ✨ Fitur Utama

### 🔐 Autentikasi & Registrasi
- **Login Multi-Role**: Login sebagai Siswa, Umum, atau Petugas dengan validasi role
- **Registrasi**: Pendaftaran pengguna baru dengan validasi form lengkap
- **Session Management**: Penyimpanan session menggunakan AsyncStorage
- **Auto-redirect**: Redirect otomatis berdasarkan role setelah login

### 📚 Manajemen Buku (User)
- **Daftar Buku**: Tampilan grid/list buku dengan filter kategori
- **Pencarian Buku**: Pencarian real-time berdasarkan judul, penulis, atau genre
- **Detail Buku**: Informasi lengkap buku dengan rekomendasi buku serupa
- **Favorit**: Simpan dan kelola buku favorit
- **Kategori**: Filter buku berdasarkan genre/kategori
- **Featured Books Slider**: Carousel buku unggulan dengan auto-scroll

### 📖 Peminjaman Buku
- **Request Peminjaman**: Ajukan peminjaman dengan pilih tanggal pinjam dan kembali
- **Status Tracking**: Tracking status peminjaman (Pending, Approved, Borrowed, Returned, Rejected)
- **Overdue Detection**: Deteksi otomatis buku yang terlambat dikembalikan
- **History**: Riwayat lengkap peminjaman pengguna
- **Real-time Updates**: Update status peminjaman secara real-time (polling setiap 3 detik)

### 👨‍💼 Dashboard Petugas
- **Dashboard Analytics**: Statistik total buku, peminjaman aktif, dan pending approvals
- **Grafik Visualisasi**: 
  - Bar Chart untuk distribusi status peminjaman
  - Pie Chart dengan persentase untuk breakdown status
- **Manajemen Buku**: 
  - Tambah buku baru
  - Edit informasi buku
  - Hapus buku
  - Pencarian buku
- **Persetujuan Peminjaman**: 
  - Approve/Reject permintaan peminjaman
  - Notifikasi permintaan baru
  - Filter pending/all requests
  - Real-time polling (setiap 3 detik)

### 👤 Profil Pengguna
- **Informasi Profil**: Tampilan data pengguna lengkap
- **Foto Profil**: Upload foto dari kamera atau galeri
- **Statistik**: Total peminjaman, aktif, dan favorit
- **Settings**: Pengaturan tema dan bahasa
- **Logout**: Keluar dari aplikasi

### 🎨 UI/UX Features
- **Dark Mode**: Tema gelap/terang dengan auto-detect system preference
- **Multi-language**: Dukungan Bahasa Indonesia dan Inggris
- **Animated Background**: Background animasi dengan Reanimated
- **Haptic Feedback**: Feedback haptic pada interaksi
- **Responsive Design**: Desain responsif untuk berbagai ukuran layar

## 🛠 Teknologi yang Digunakan

### Core Framework
- **Expo** (~54.0.27) - React Native framework
- **React Native** (0.81.5) - Mobile framework
- **React** (19.1.0) - UI library
- **TypeScript** (5.9.2) - Type safety

### Navigation & Routing
- **Expo Router** (~6.0.17) - File-based routing dengan typed routes
- **React Navigation** - Navigation library

### UI Components
- **React Native Paper** (^5.11.3) - Material Design components
- **Lucide React Native** (^0.344.0) - Icon library
- **NativeWind** (^4.2.1) - Tailwind CSS for React Native
- **Tailwind CSS** (^3.4.17) - Utility-first CSS

### Storage & State Management
- **AsyncStorage** (1.23.1) - Local persistent storage
- **React Context API** - Global state management (Theme, Language)

### Animations
- **React Native Reanimated** (~4.1.1) - High-performance animations
- **React Native Gesture Handler** (~2.28.0) - Gesture handling

### Utilities
- **Day.js** (^1.11.19) - Date manipulation
- **Expo Image Picker** (~17.0.9) - Image selection
- **Expo Haptics** (~15.0.8) - Haptic feedback

## 📁 Struktur Project

```
perpustakaan_mobile/
├── app/                          # Expo Router pages
│   ├── _layout.tsx              # Root layout dengan auth guard
│   ├── login.tsx                # Login screen
│   ├── register.tsx              # Register screen
│   ├── settings.tsx              # Settings screen
│   ├── (tabs)/                   # User tabs (Siswa/Umum)
│   │   ├── _layout.tsx          # Tab navigation
│   │   ├── index.tsx            # Home screen (buku)
│   │   ├── news.tsx             # News screen
│   │   ├── favorites.tsx        # Favorites screen
│   │   ├── borrowings.tsx       # Borrowings screen
│   │   └── profile.tsx          # Profile screen
│   ├── (tabs-officer)/          # Officer tabs
│   │   ├── _layout.tsx          # Officer tab navigation
│   │   ├── dashboard.tsx        # Dashboard dengan statistik
│   │   ├── books.tsx           # Manajemen buku
│   │   ├── approvals.tsx       # Persetujuan peminjaman
│   │   └── profile.tsx          # Officer profile
│   ├── book/
│   │   └── [id].tsx             # Book detail screen
│   └── officer/
│       └── book/
│           ├── new.tsx          # Tambah buku baru
│           └── [id]/
│               └── edit.tsx     # Edit buku
├── components/                   # Reusable components
│   ├── AnimatedBackgroundBoxes.tsx  # Animated background
│   ├── DatePicker.tsx           # Date picker component
│   └── ui/                      # UI components
├── contexts/                     # React Context providers
│   ├── ThemeContext.tsx         # Theme management (light/dark/auto)
│   └── LanguageContext.tsx      # Multi-language support
├── utils/                        # Utility functions
│   ├── data.ts                  # Data operations (books, users)
│   └── storage.ts               # AsyncStorage wrapper
├── types/                        # TypeScript types
│   └── index.ts                 # Type definitions
├── constants/                    # Constants
│   └── paper-theme.ts           # React Native Paper themes
├── data/                         # Static data
│   ├── books.json               # Dummy books data
│   └── users.json               # Dummy users data
├── hooks/                        # Custom hooks
├── assets/                       # Images, fonts, etc.
└── scripts/                      # Build scripts
```

## 🔑 Algoritma & Logika Utama

### 1. Authentication & Authorization Flow

**Algoritma Login** (`app/login.tsx`):
```typescript
1. User input email, password, dan pilih role
2. Cek user dari AsyncStorage (registered users)
3. Jika tidak ditemukan, cek dari JSON data (demo users)
4. Validasi password dan role match
5. Jika valid, simpan user ke AsyncStorage
6. Redirect berdasarkan role:
   - petugas → /(tabs-officer)/dashboard
   - siswa/umum → /(tabs)
```

**Auth Guard** (`app/_layout.tsx`):
```typescript
1. Check user session dari AsyncStorage
2. Jika tidak login → redirect ke /login
3. Jika login → check role:
   - petugas → ensure di (tabs-officer) routes
   - siswa/umum → ensure di (tabs) routes
4. Re-check auth saat navigation (setiap 100ms setelah segment change)
```

### 2. Data Management Algorithm

**Book Data Merging** (`utils/data.ts`):
```typescript
// Merge strategy: JSON sebagai base, storage override
1. Load books dari JSON file (base data)
2. Load books dari AsyncStorage (CRUD operations)
3. Merge:
   - Jika book ID sama → storage override JSON
   - Jika book baru di storage → tambahkan
4. Cache hasil merge untuk performa
5. Clear cache saat ada modifikasi (add/update/delete)
```

**Cache Management**:
- Cache books di memory untuk menghindari multiple async calls
- Clear cache otomatis saat CRUD operations
- Sync dan async versions untuk backward compatibility

### 3. Search & Filter Algorithm

**Search Algorithm** (`app/(tabs)/index.tsx`):
```typescript
1. Real-time search saat user mengetik
2. Search di: title, author, genre (case-insensitive)
3. Limit hasil dropdown ke 5 items
4. Filter by category:
   - Pre-load books by genre untuk performa
   - Filter dari genre map yang sudah di-cache
5. Combine search + category filter
```

**Performance Optimization**:
- Pre-load books by genre ke Map structure
- Debounce search queries
- Limit search results untuk dropdown

### 4. Borrowing Management Algorithm

**Borrowing Request** (`app/book/[id].tsx`):
```typescript
1. Check book availability:
   - Hitung active borrowings (status: borrowed/approved, due_date >= today)
   - available = stock - active_borrowings
2. Check user borrowing status:
   - Cek pending request untuk buku ini
   - Cek active borrowing untuk buku ini
3. Validasi:
   - Tidak bisa pinjam jika sudah pending/borrowed
   - Tidak bisa pinjam jika stock habis
4. Create borrowing dengan status 'pending'
```

**Status Tracking**:
- `pending`: Menunggu persetujuan petugas
- `approved`: Disetujui, siap dipinjam
- `borrowed`: Sedang dipinjam
- `returned`: Sudah dikembalikan
- `rejected`: Ditolak

**Overdue Detection**:
```typescript
isOverdue = (dueDate, status) => {
  if (status === 'returned') return false
  return new Date(dueDate) < today
}
```

### 5. Real-time Updates Algorithm

**Polling Strategy**:
```typescript
// Officer Dashboard & Approvals
useFocusEffect(() => {
  loadData()
  const interval = setInterval(loadData, 5000) // 5 detik
  return () => clearInterval(interval)
})

// User Borrowings
useFocusEffect(() => {
  loadBorrowings()
  const interval = setInterval(loadBorrowings, 3000) // 3 detik
  return () => clearInterval(interval)
})
```

**Optimization**:
- Polling hanya saat screen focused
- Clear interval saat unmount
- Refresh control untuk manual refresh

### 6. Chart Rendering Algorithm

**Bar Chart** (`app/(tabs-officer)/dashboard.tsx`):
```typescript
1. Calculate max value dari semua status
2. Calculate percentage per status
3. Bar height = (percentage / 100) * maxHeight
4. Render dengan animated bars
```

**Pie Chart**:
```typescript
1. Calculate total dari semua status
2. Calculate angle per slice: (value / total) * 360
3. Generate SVG path untuk setiap slice:
   - Start angle, end angle
   - Large arc flag untuk slice > 180°
4. Render dengan react-native-svg
5. Display percentage labels
```

### 7. Theme & Language Management

**Theme Algorithm** (`contexts/ThemeContext.tsx`):
```typescript
1. Load saved theme dari AsyncStorage (light/dark/auto)
2. Jika 'auto' → detect system color scheme
3. Update theme saat:
   - Theme mode berubah
   - System color scheme berubah (untuk auto mode)
4. Apply theme ke PaperProvider dan NavigationThemeProvider
```

**Language Algorithm** (`contexts/LanguageContext.tsx`):
```typescript
1. Load saved language dari AsyncStorage (id/en)
2. Provide translations object berdasarkan language
3. Update semua text menggunakan t[key] pattern
4. Persist language preference
```

### 8. Image Management Algorithm

**Profile Image** (`app/(tabs)/profile.tsx`):
```typescript
1. Request permission (camera/gallery)
2. Pick image dengan ImagePicker
3. Save image URI ke user object
4. Update di:
   - Current user (AsyncStorage)
   - All users list (untuk konsistensi)
5. Display dengan fallback ke Avatar dengan initials
```

### 9. Featured Books Slider Algorithm

**Auto-scroll Slider** (`app/(tabs)/index.tsx`):
```typescript
1. Filter featured books (available > 0, limit 5)
2. Auto-scroll setiap 4 detik
3. Animated scroll dengan FlatList
4. Pagination dots dengan animated width/opacity
5. Pause auto-scroll saat:
   - Search aktif
   - Category filter aktif
```

**Animation**:
- Scale transform untuk current slide
- Opacity fade untuk adjacent slides
- Smooth scroll dengan Animated API

### 10. Storage Management Algorithm

**AsyncStorage Structure**:
```typescript
{
  '@perpustakaan:user': User object,
  '@perpustakaan:favorites': [bookId1, bookId2, ...],
  '@perpustakaan:borrowings': [Borrowing objects],
  '@perpustakaan:books': [Book objects (CRUD)],
  '@perpustakaan:all_users': [All registered users],
  '@perpustakaan:theme': 'light' | 'dark' | 'auto',
  '@perpustakaan:language': 'id' | 'en'
}
```

**Data Persistence Strategy**:
- User session: Persist di AsyncStorage
- Favorites: Array of book IDs
- Borrowings: Full objects dengan status tracking
- Books: Merge JSON + Storage (JSON sebagai base)
- Settings: Theme dan language preferences

## 🚀 Instalasi & Setup

### Prerequisites
- Node.js 18+ 
- npm atau yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app (untuk testing di device) atau Android Studio / Xcode (untuk emulator)

### Instalasi

```bash
# Clone repository
git clone <repository-url>
cd perpustakaan_mobile

# Install dependencies
npm install

# Jalankan aplikasi
npm start
# atau
npx expo start
```

### Menjalankan di Device/Emulator

**Android:**
```bash
npm run android
# atau tekan 'a' di Expo CLI
```

**iOS:**
```bash
npm run ios
# atau tekan 'i' di Expo CLI
```

**Web:**
```bash
npm run web
# atau tekan 'w' di Expo CLI
```

## 📱 Build APK/IPA

### Development Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login ke Expo
eas login

# Build APK (Android)
eas build --platform android --profile preview

# Build IPA (iOS)
eas build --platform ios --profile preview
```

### Production Build

```bash
# Android
eas build --platform android --profile production

# iOS
eas build --platform ios --profile production
```

## 🔑 Akun Demo

### User (Siswa/Umum)
```
Email: john@example.com
Password: password123
Role: Siswa

Email: jane@example.com
Password: password123
Role: Siswa

```

### Petugas
```
Email: petugas@perpustakaan.com
Password: petugas123
Role: Petugas
```

## 📊 Data Structure

### Book Interface
```typescript
interface Book {
  id: number
  title: string
  author: string
  isbn: string
  genre: string
  description: string
  image_url: string
  stock: number
  available: number
  published_year: number
  publisher: string
}
```

### User Interface
```typescript
interface User {
  id: number
  name: string
  email: string
  password: string
  role: 'siswa' | 'umum' | 'petugas'
  phone?: string
  address?: string
  profile_image?: string
}
```

### Borrowing Interface
```typescript
interface Borrowing {
  id: number
  user_id: number
  book_id: number
  borrow_date: string
  return_date?: string
  due_date: string
  status: 'pending' | 'approved' | 'borrowed' | 'returned' | 'rejected'
}
```

## 🎨 Design System

### Color Palette
- **Primary**: `#3b82f6` (Blue)
- **Secondary**: `#8b5cf6` (Purple)
- **Success**: `#10b981` (Green)
- **Warning**: `#f59e0b` (Yellow)
- **Error**: `#ef4444` (Red)

### Theme
- **Light Mode**: White background, dark text
- **Dark Mode**: Dark gray background (#111827), light text
- **Auto**: Follow system preference

### Typography
- Menggunakan React Native Paper typography variants
- Font weights: regular, semibold, bold

## 🔄 State Management

### Global State (Context API)
1. **ThemeContext**: Theme mode dan current theme
2. **LanguageContext**: Current language dan translations

### Local State
- Component-level state dengan `useState`
- AsyncStorage untuk persistence
- No external state management library (Redux, Zustand, etc.)

## 📝 Fitur Tambahan

### Notifikasi
- Badge count pada tab "Persetujuan" untuk pending requests
- Banner notifikasi untuk permintaan baru di dashboard petugas

### Validasi Form
- Email format validation
- Password minimum length (6 karakter)
- Required fields validation
- Password confirmation match

### Error Handling
- Try-catch blocks untuk async operations
- User-friendly error messages
- Fallback UI untuk error states

## 🐛 Known Issues & Limitations

1. **No Backend**: Semua data disimpan di AsyncStorage (local storage)
   - Data tidak tersinkronisasi antar device
   - Data hilang saat uninstall app
   
2. **No Real-time Sync**: Menggunakan polling untuk update
   - Bukan real-time WebSocket connection
   - Delay beberapa detik untuk update

3. **Image Storage**: Profile images disimpan sebagai URI
   - Tidak ada cloud storage
   - Hanya support local images

4. **No Push Notifications**: Tidak ada push notification untuk update

## 🚧 Future Improvements


- Reading progress tracking
- borrowing history
- Multi-language expansion
- Tidak connect Database
- Data disimpan di AsyncStorage


## 📄 License

MIT

## 🤝 Kontribusi

Silakan buat issue atau pull request jika ada yang ingin ditambahkan atau diperbaiki.

## 👨‍💻 Developer Notes

### Key Design Decisions

1. **File-based Routing**: Menggunakan Expo Router untuk routing yang lebih intuitif
2. **Context API**: Memilih Context API daripada Redux untuk simplicity
3. **AsyncStorage**: Local storage untuk MVP, mudah di-upgrade ke backend
4. **Polling**: Real-time updates dengan polling (bukan WebSocket) untuk simplicity
5. **Material Design**: React Native Paper untuk konsistensi UI

### Performance Optimizations

1. **Book Caching**: Cache books di memory untuk menghindari re-fetch
2. **Genre Pre-loading**: Pre-load books by genre untuk filter yang cepat
3. **Lazy Loading**: Limit search results untuk performa
4. **Animated Optimization**: Menggunakan Reanimated untuk smooth animations
5. **Image Optimization**: Resize images sebelum upload

---

**Dibuat dengan ❤️ menggunakan React Native & Expo**
