import React, {createContext, useContext, useState, useEffect, ReactNode} from 'react';
import {storage} from '@/utils/storage';

type Language = 'id' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: any;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const translations = {
  id: {
    // Login & Register
    welcomeBack: 'Selamat Datang Kembali',
    signInContinue: 'Masuk untuk melanjutkan ke akun Anda',
    email: 'Email',
    password: 'Kata Sandi',
    forgotPassword: 'Lupa Kata Sandi?',
    login: 'Masuk',
    dontHaveAccount: 'Belum punya akun?',
    signUp: 'Daftar',
    createAccount: 'Buat Akun',
    fillDetails: 'Isi detail Anda untuk memulai',
    fullname: 'Nama Lengkap',
    gender: 'Jenis Kelamin',
    male: 'Laki-laki',
    female: 'Perempuan',
    phoneNumber: 'Nomor Telepon',
    confirmPassword: 'Konfirmasi Kata Sandi',
    agreeTerms: 'Saya setuju dengan',
    termsPrivacy: 'Syarat & Privasi',
    alreadyHaveAccount: 'Sudah punya akun?',
    signIn: 'Masuk',
    loginAs: 'Masuk Sebagai',
    student: 'Siswa',
    general: 'Umum',
    officer: 'Petugas',
    
    // Home
    perpustakaan: 'Perpustakaan SMK',
    tarunaBhakti: 'Taruna Bhakti',
    searchBooks: 'Cari buku...',
    categories: 'Kategori',
    featured: 'Unggulan',
    available: 'Tersedia',
    copiesLeft: 'salinan tersisa',
    outOfStock: 'Habis',
    booksAvailable: 'buku tersedia',
    viewAll: 'Lihat Semua',
    
    // Favorites
    favoriteBooks: 'Buku Favorit',
    noFavorites: 'Belum Ada Favorit',
    noFavoritesDesc: 'Buku yang Anda favoritkan akan muncul di sini',
    favoriteBooksCount: 'buku favorit',
    
    // Borrowings
    myBorrowings: 'Peminjaman Saya',
    noBorrowings: 'Belum Ada Peminjaman',
    noBorrowingsDesc: 'Buku yang Anda pinjam akan muncul di sini',
    totalBorrowings: 'total peminjaman',
    borrowDate: 'Tanggal Pinjam',
    dueDate: 'Jatuh Tempo',
    returnDate: 'Tanggal Kembali',
    overdue: 'Terlambat',
    borrowed: 'Dipinjam',
    returned: 'Dikembalikan',
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    viewDetails: 'Detail',
    exploreBooks: 'Jelajahi Buku',
    
    // Book Detail
    bookNotFound: 'Buku tidak ditemukan',
    description: 'Deskripsi',
    bookInformation: 'Informasi Buku',
    publisher: 'Penerbit',
    publishedYear: 'Tahun Terbit',
    stock: 'Stok',
    books: 'buku',
    recommendedBooks: 'Buku Rekomendasi',
    borrowBook: 'Pinjam Buku',
    currentlyBorrowed: 'Sedang Dipinjam',
    notAvailable: 'Tidak Tersedia',
    processing: 'Memproses...',
    borrow: 'Pinjam',
    requestSubmitted: 'Permintaan Dikirim',
    waitingForApproval: 'Permintaan peminjaman Anda sedang menunggu persetujuan petugas',
    waitingForApprovalButton: 'Menunggu Persetujuan Petugas',
    
    // Profile
    noUserData: 'Tidak ada data pengguna',
    student: 'Siswa',
    generalUser: 'Pengguna Umum',
    profileInformation: 'Informasi Profil',
    viewFavoriteBooks: 'Lihat buku favorit Anda',
    borrowingHistory: 'Riwayat Peminjaman',
    viewBorrowingHistory: 'Lihat riwayat peminjaman Anda',
    settings: 'Pengaturan',
    settingsDesc: 'Tampilan, bahasa, dan lainnya',
    logout: 'Keluar',
    confirm: 'Konfirmasi',
    logoutConfirm: 'Apakah Anda yakin ingin keluar?',
    takePhoto: 'Ambil Foto',
    chooseFromGallery: 'Pilih dari Galeri',
    removePhoto: 'Hapus Foto',
    permissionRequired: 'Izin Diperlukan',
    cameraPermissionMessage: 'Aplikasi memerlukan izin untuk mengakses kamera dan galeri foto.',
    profileImageUpdated: 'Foto profil berhasil diperbarui',
    failedToUpdateImage: 'Gagal memperbarui foto profil',
    removeProfileImageConfirm: 'Apakah Anda yakin ingin menghapus foto profil?',
    remove: 'Hapus',
    failedToLoadImage: 'Gagal memuat gambar',
    failedToTakePhoto: 'Gagal mengambil foto',
    failedToRemoveImage: 'Gagal menghapus foto profil',
    changeProfilePhoto: 'Ubah Foto Profil',
    selectOption: 'Pilih opsi',
    
    // Officer
    dashboard: 'Dashboard Petugas',
    manageBooks: 'Kelola koleksi buku',
    totalBooks: 'Total Buku',
    pendingApprovals: 'Menunggu Persetujuan',
    activeBorrowings: 'Peminjaman Aktif',
    approvals: 'Persetujuan Peminjaman',
    noPendingApprovals: 'Tidak ada permintaan yang menunggu',
    approve: 'Setujui',
    reject: 'Tolak',
    rejectRequest: 'Tolak Permintaan',
    rejectConfirm: 'Apakah Anda yakin ingin menolak permintaan ini?',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    success: 'Berhasil',
    error: 'Error',
    failedToApprove: 'Gagal menyetujui peminjaman',
    failedToReject: 'Gagal menolak peminjaman',
    addBook: 'Tambah Buku',
    editBook: 'Edit Buku',
    deleteBook: 'Hapus Buku',
    deleteBookConfirm: 'Apakah Anda yakin ingin menghapus buku ini?',
    delete: 'Hapus',
    edit: 'Edit',
    bookTitle: 'Judul Buku',
    author: 'Penulis',
    bookImageUrl: 'URL Gambar Buku',
    fillAllFields: 'Semua field wajib diisi',
    bookAdded: 'Buku berhasil ditambahkan',
    failedToAddBook: 'Gagal menambahkan buku',
    bookUpdated: 'Buku berhasil diperbarui',
    failedToUpdateBook: 'Gagal memperbarui buku',
    bookDeleted: 'Buku berhasil dihapus',
    failedToDeleteBook: 'Gagal menghapus buku',
    ok: 'OK',
    noBooksFound: 'Tidak ada buku ditemukan',
    borrowingChart: 'Grafik Peminjaman',
    borrowed: 'Dipinjam',
    returned: 'Dikembalikan',
    newRequestNotification: 'Ada Permintaan Baru!',
    pendingRequest: 'permintaan menunggu persetujuan',
    newRequest: 'Permintaan Baru - Perlu Tindakan',
    barChart: 'Grafik Batang',
    pieChart: 'Grafik Lingkaran',
    noData: 'Tidak ada data',
    total: 'Total',
    
    // Common
    all: 'Semua',
    save: 'Simpan',
    cancel: 'Batal',
  },
  en: {
    // Login & Register
    welcomeBack: 'Welcome Back',
    signInContinue: 'Sign in to continue to your account',
    email: 'Email',
    password: 'Password',
    forgotPassword: 'Forgot Password?',
    login: 'Login',
    dontHaveAccount: "Don't have an account?",
    signUp: 'Sign Up',
    createAccount: 'Create Account',
    fillDetails: 'Fill in your details to get started',
    fullname: 'Fullname',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    phoneNumber: 'Phone Number',
    confirmPassword: 'Confirm Password',
    agreeTerms: 'I agree with',
    termsPrivacy: 'Terms & Privacy',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign In',
    loginAs: 'Login As',
    student: 'Student',
    general: 'General',
    officer: 'Officer',
    
    // Home
    perpustakaan: 'SMK Library',
    tarunaBhakti: 'Taruna Bhakti',
    searchBooks: 'Search books...',
    categories: 'Categories',
    featured: 'Featured',
    available: 'Available',
    copiesLeft: 'copies left',
    outOfStock: 'Out of Stock',
    booksAvailable: 'books available',
    viewAll: 'View All',
    
    // Favorites
    favoriteBooks: 'Favorite Books',
    noFavorites: 'No Favorites Yet',
    noFavoritesDesc: 'Books you favorite will appear here',
    favoriteBooksCount: 'favorite books',
    
    // Borrowings
    myBorrowings: 'My Borrowings',
    noBorrowings: 'No Borrowings Yet',
    noBorrowingsDesc: 'Books you borrow will appear here',
    totalBorrowings: 'total borrowings',
    borrowDate: 'Borrow Date',
    dueDate: 'Due Date',
    returnDate: 'Return Date',
    overdue: 'Overdue',
    borrowed: 'Borrowed',
    returned: 'Returned',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    viewDetails: 'Details',
    exploreBooks: 'Explore Books',
    
    // Book Detail
    bookNotFound: 'Book not found',
    description: 'Description',
    bookInformation: 'Book Information',
    publisher: 'Publisher',
    publishedYear: 'Published Year',
    stock: 'Stock',
    books: 'books',
    recommendedBooks: 'Recommended Books',
    borrowBook: 'Borrow Book',
    currentlyBorrowed: 'Currently Borrowed',
    notAvailable: 'Not Available',
    processing: 'Processing...',
    borrow: 'Borrow',
    requestSubmitted: 'Request Submitted',
    waitingForApproval: 'Your borrowing request is waiting for officer approval',
    waitingForApprovalButton: 'Waiting for Officer Approval',
    
    // Profile
    noUserData: 'No user data',
    student: 'Student',
    generalUser: 'General User',
    profileInformation: 'Profile Information',
    viewFavoriteBooks: 'View your favorite books',
    borrowingHistory: 'Borrowing History',
    viewBorrowingHistory: 'View your borrowing history',
    settings: 'Settings',
    settingsDesc: 'Appearance, language, and more',
    logout: 'Logout',
    confirm: 'Confirm',
    logoutConfirm: 'Are you sure you want to logout?',
    takePhoto: 'Take Photo',
    chooseFromGallery: 'Choose from Gallery',
    removePhoto: 'Remove Photo',
    permissionRequired: 'Permission Required',
    cameraPermissionMessage: 'The app needs permission to access camera and photo library.',
    profileImageUpdated: 'Profile image updated successfully',
    failedToUpdateImage: 'Failed to update profile image',
    removeProfileImageConfirm: 'Are you sure you want to remove profile image?',
    remove: 'Remove',
    failedToLoadImage: 'Failed to load image',
    failedToTakePhoto: 'Failed to take photo',
    failedToRemoveImage: 'Failed to remove profile image',
    changeProfilePhoto: 'Change Profile Photo',
    selectOption: 'Select an option',
    
    // Officer
    dashboard: 'Officer Dashboard',
    manageBooks: 'Manage book collection',
    totalBooks: 'Total Books',
    pendingApprovals: 'Pending Approvals',
    activeBorrowings: 'Active Borrowings',
    approvals: 'Borrowing Approvals',
    noPendingApprovals: 'No pending requests',
    approve: 'Approve',
    reject: 'Reject',
    rejectRequest: 'Reject Request',
    rejectConfirm: 'Are you sure you want to reject this request?',
    approved: 'Approved',
    rejected: 'Rejected',
    success: 'Success',
    error: 'Error',
    failedToApprove: 'Failed to approve borrowing',
    failedToReject: 'Failed to reject borrowing',
    addBook: 'Add Book',
    editBook: 'Edit Book',
    deleteBook: 'Delete Book',
    deleteBookConfirm: 'Are you sure you want to delete this book?',
    delete: 'Delete',
    edit: 'Edit',
    bookTitle: 'Book Title',
    author: 'Author',
    bookImageUrl: 'Book Image URL',
    fillAllFields: 'All fields are required',
    bookAdded: 'Book added successfully',
    failedToAddBook: 'Failed to add book',
    bookUpdated: 'Book updated successfully',
    failedToUpdateBook: 'Failed to update book',
    bookDeleted: 'Book deleted successfully',
    failedToDeleteBook: 'Failed to delete book',
    ok: 'OK',
    noBooksFound: 'No books found',
    borrowingChart: 'Borrowing Chart',
    borrowed: 'Borrowed',
    returned: 'Returned',
    newRequestNotification: 'New Request!',
    pendingRequest: 'requests pending approval',
    newRequest: 'New Request - Action Required',
    barChart: 'Bar Chart',
    pieChart: 'Pie Chart',
    noData: 'No data',
    total: 'Total',
    
    // Common
    all: 'All',
    save: 'Save',
    cancel: 'Cancel',
  },
};

export function LanguageProvider({children}: {children: ReactNode}) {
  const [language, setLanguageState] = useState<Language>('id');

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    const savedLanguage = await storage.getLanguage();
    setLanguageState(savedLanguage);
  };

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    await storage.setLanguage(lang);
  };

  const value: LanguageContextType = {
    language,
    setLanguage,
    t: translations[language],
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

