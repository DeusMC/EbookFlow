export const STORAGE_KEYS = {
  BOOKS: "@pageturn/books",
  READING_SETTINGS: "@pageturn/reading_settings",
  USER_PROFILE: "@pageturn/user_profile",
  BOOKMARKS: "@pageturn/bookmarks",
  HIGHLIGHTS: "@pageturn/highlights",
  READING_PROGRESS: "@pageturn/reading_progress",
};

export const DEFAULT_READING_SETTINGS = {
  theme: "light" as "light" | "sepia" | "dark",
  fontFamily: "serif" as "serif" | "sans" | "system",
  fontSize: 18,
  lineSpacing: 1.6,
  marginSize: "medium" as "small" | "medium" | "large",
  brightness: 1,
  pageTurnAnimation: true,
};

export const DEFAULT_USER_PROFILE = {
  displayName: "Reader",
  avatarIndex: 0,
};

export type Book = {
  id: string;
  title: string;
  author: string;
  format: "pdf" | "epub" | "txt";
  uri: string;
  coverUri?: string;
  totalPages: number;
  currentPage: number;
  lastReadAt?: string;
  addedAt: string;
  fileSize: number;
};

export type Bookmark = {
  id: string;
  bookId: string;
  page: number;
  createdAt: string;
  title?: string;
};

export type Highlight = {
  id: string;
  bookId: string;
  page: number;
  text: string;
  color: "yellow" | "green" | "blue" | "pink";
  note?: string;
  createdAt: string;
};

export type ReadingSettings = typeof DEFAULT_READING_SETTINGS;
export type UserProfile = typeof DEFAULT_USER_PROFILE;
