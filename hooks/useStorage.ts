import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  STORAGE_KEYS,
  DEFAULT_READING_SETTINGS,
  DEFAULT_USER_PROFILE,
  Book,
  Bookmark,
  Highlight,
  ReadingSettings,
  UserProfile,
} from "@/constants/storage";

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBooks = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.BOOKS);
      if (stored) {
        setBooks(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load books:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const addBook = async (book: Book) => {
    const newBooks = [...books, book];
    setBooks(newBooks);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(newBooks));
  };

  const updateBook = async (bookId: string, updates: Partial<Book>) => {
    const newBooks = books.map((b) =>
      b.id === bookId ? { ...b, ...updates } : b
    );
    setBooks(newBooks);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(newBooks));
  };

  const deleteBook = async (bookId: string) => {
    const newBooks = books.filter((b) => b.id !== bookId);
    setBooks(newBooks);
    await AsyncStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(newBooks));
  };

  const getBook = (bookId: string) => books.find((b) => b.id === bookId);

  return { books, loading, addBook, updateBook, deleteBook, getBook, refresh: loadBooks };
}

export function useReadingSettings() {
  const [settings, setSettings] = useState<ReadingSettings>(
    DEFAULT_READING_SETTINGS
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.READING_SETTINGS);
        if (stored) {
          setSettings({ ...DEFAULT_READING_SETTINGS, ...JSON.parse(stored) });
        }
      } catch (error) {
        console.error("Failed to load reading settings:", error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const updateSettings = async (updates: Partial<ReadingSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await AsyncStorage.setItem(
      STORAGE_KEYS.READING_SETTINGS,
      JSON.stringify(newSettings)
    );
  };

  return { settings, loading, updateSettings };
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
        if (stored) {
          setProfile({ ...DEFAULT_USER_PROFILE, ...JSON.parse(stored) });
        }
      } catch (error) {
        console.error("Failed to load user profile:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    await AsyncStorage.setItem(
      STORAGE_KEYS.USER_PROFILE,
      JSON.stringify(newProfile)
    );
  };

  return { profile, loading, updateProfile };
}

export function useBookmarks(bookId?: string) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      if (stored) {
        const allBookmarks: Bookmark[] = JSON.parse(stored);
        setBookmarks(
          bookId ? allBookmarks.filter((b) => b.bookId === bookId) : allBookmarks
        );
      }
    } catch (error) {
      console.error("Failed to load bookmarks:", error);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const addBookmark = async (bookmark: Bookmark) => {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    const allBookmarks: Bookmark[] = stored ? JSON.parse(stored) : [];
    const newAllBookmarks = [...allBookmarks, bookmark];
    await AsyncStorage.setItem(
      STORAGE_KEYS.BOOKMARKS,
      JSON.stringify(newAllBookmarks)
    );
    setBookmarks((prev) => [...prev, bookmark]);
  };

  const removeBookmark = async (bookmarkId: string) => {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    const allBookmarks: Bookmark[] = stored ? JSON.parse(stored) : [];
    const newAllBookmarks = allBookmarks.filter((b) => b.id !== bookmarkId);
    await AsyncStorage.setItem(
      STORAGE_KEYS.BOOKMARKS,
      JSON.stringify(newAllBookmarks)
    );
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
  };

  const isPageBookmarked = (page: number) =>
    bookmarks.some((b) => b.page === page);

  return { bookmarks, loading, addBookmark, removeBookmark, isPageBookmarked, refresh: loadBookmarks };
}

export function useHighlights(bookId?: string) {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHighlights = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.HIGHLIGHTS);
      if (stored) {
        const allHighlights: Highlight[] = JSON.parse(stored);
        setHighlights(
          bookId
            ? allHighlights.filter((h) => h.bookId === bookId)
            : allHighlights
        );
      }
    } catch (error) {
      console.error("Failed to load highlights:", error);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    loadHighlights();
  }, [loadHighlights]);

  const addHighlight = async (highlight: Highlight) => {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.HIGHLIGHTS);
    const allHighlights: Highlight[] = stored ? JSON.parse(stored) : [];
    const newAllHighlights = [...allHighlights, highlight];
    await AsyncStorage.setItem(
      STORAGE_KEYS.HIGHLIGHTS,
      JSON.stringify(newAllHighlights)
    );
    setHighlights((prev) => [...prev, highlight]);
  };

  const updateHighlight = async (
    highlightId: string,
    updates: Partial<Highlight>
  ) => {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.HIGHLIGHTS);
    const allHighlights: Highlight[] = stored ? JSON.parse(stored) : [];
    const newAllHighlights = allHighlights.map((h) =>
      h.id === highlightId ? { ...h, ...updates } : h
    );
    await AsyncStorage.setItem(
      STORAGE_KEYS.HIGHLIGHTS,
      JSON.stringify(newAllHighlights)
    );
    setHighlights((prev) =>
      prev.map((h) => (h.id === highlightId ? { ...h, ...updates } : h))
    );
  };

  const removeHighlight = async (highlightId: string) => {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.HIGHLIGHTS);
    const allHighlights: Highlight[] = stored ? JSON.parse(stored) : [];
    const newAllHighlights = allHighlights.filter((h) => h.id !== highlightId);
    await AsyncStorage.setItem(
      STORAGE_KEYS.HIGHLIGHTS,
      JSON.stringify(newAllHighlights)
    );
    setHighlights((prev) => prev.filter((h) => h.id !== highlightId));
  };

  return { highlights, loading, addHighlight, updateHighlight, removeHighlight, refresh: loadHighlights };
}
