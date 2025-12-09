import booksData from '../data/books.json';
import usersData from '../data/users.json';
import {Book, User} from '../types';
import {storage} from './storage';

// Cache untuk menghindari multiple async calls
let cachedBooks: Book[] | null = null;

export const getBooks = async (): Promise<Book[]> => {
  // If cached, return cache
  if (cachedBooks) {
    return cachedBooks;
  }

  // Get books from storage (CRUD operations)
  const storedBooks = await storage.getBooks();
  
  // Get books from JSON file
  const jsonBooks = booksData as Book[];
  
  // Merge: JSON books as base, stored books override by ID, new stored books added
  const mergedBooks = [...jsonBooks];
  
  storedBooks.forEach((storedBook: Book) => {
    const existingIndex = mergedBooks.findIndex(b => b.id === storedBook.id);
    if (existingIndex >= 0) {
      // Update existing book
      mergedBooks[existingIndex] = storedBook;
    } else {
      // Add new book
      mergedBooks.push(storedBook);
    }
  });
  
  cachedBooks = mergedBooks;
  return mergedBooks;
};

// Sync version for backward compatibility (uses cache or JSON only)
export const getBooksSync = (): Book[] => {
  if (cachedBooks) {
    return cachedBooks;
  }
  return booksData as Book[];
};

export const getBookById = async (id: number): Promise<Book | undefined> => {
  const allBooks = await getBooks();
  return allBooks.find(book => book.id === id);
};

// Sync version for backward compatibility
export const getBookByIdSync = (id: number): Book | undefined => {
  if (cachedBooks) {
    return cachedBooks.find(book => book.id === id);
  }
  return booksData.find(book => book.id === id) as Book | undefined;
};

export const getUsers = (): User[] => {
  return usersData as User[];
};

export const getUserByEmail = (email: string): User | undefined => {
  return usersData.find(user => user.email === email) as User | undefined;
};

export const searchBooks = async (query: string): Promise<Book[]> => {
  const allBooks = await getBooks();
  const lowerQuery = query.toLowerCase();
  return allBooks.filter(
    book =>
      book.title.toLowerCase().includes(lowerQuery) ||
      book.author.toLowerCase().includes(lowerQuery) ||
      book.genre.toLowerCase().includes(lowerQuery)
  );
};

// Sync version for backward compatibility
export const searchBooksSync = (query: string): Book[] => {
  const allBooks = getBooksSync();
  const lowerQuery = query.toLowerCase();
  return allBooks.filter(
    book =>
      book.title.toLowerCase().includes(lowerQuery) ||
      book.author.toLowerCase().includes(lowerQuery) ||
      book.genre.toLowerCase().includes(lowerQuery)
  );
};

export const getBooksByGenre = async (genre: string): Promise<Book[]> => {
  const allBooks = await getBooks();
  return allBooks.filter(book => book.genre === genre);
};

// Sync version
export const getBooksByGenreSync = (genre: string): Book[] => {
  const allBooks = getBooksSync();
  return allBooks.filter(book => book.genre === genre);
};

export const getTrendingBooks = async (): Promise<Book[]> => {
  const allBooks = await getBooks();
  // Return first 5 books as trending
  return allBooks.slice(0, 5);
};

// Sync version
export const getTrendingBooksSync = (): Book[] => {
  const allBooks = getBooksSync();
  return allBooks.slice(0, 5);
};

// Clear cache when books are modified
export const clearBooksCache = () => {
  cachedBooks = null;
};


