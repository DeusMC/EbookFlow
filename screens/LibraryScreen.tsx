import React, { useState, useMemo } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  TextInput,
  Platform,
  Dimensions,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
} from "react-native-reanimated";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useBooks, useUserProfile } from "@/hooks/useStorage";
import { LibraryStackParamList } from "@/navigation/LibraryStackNavigator";
import {
  Spacing,
  BorderRadius,
  AccentColors,
  Shadows,
} from "@/constants/theme";
import { Book } from "@/constants/storage";

const { width } = Dimensions.get("window");
const CARD_GAP = Spacing.md;
const CARD_WIDTH = (width - Spacing.xl * 2 - CARD_GAP) / 2;

const AVATARS = [
  require("../assets/images/avatars/open-book.png"),
  require("../assets/images/avatars/reading-person.png"),
  require("../assets/images/avatars/stacked-books.png"),
];

type NavigationProp = NativeStackNavigationProp<LibraryStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function BookCard({
  book,
  onPress,
}: {
  book: Book;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const progress = book.totalPages > 0 ? book.currentPage / book.totalPages : 0;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      }}
      style={[
        styles.bookCard,
        { backgroundColor: theme.backgroundDefault },
        animatedStyle,
      ]}
    >
      <View style={styles.coverContainer}>
        {book.coverUri ? (
          <Image
            source={{ uri: book.coverUri }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[styles.placeholderCover, { backgroundColor: theme.backgroundSecondary }]}
          >
            <Feather name="book" size={32} color={theme.tabIconDefault} />
          </View>
        )}
      </View>
      <View style={styles.bookInfo}>
        <ThemedText type="body" numberOfLines={2} style={styles.bookTitle}>
          {book.title}
        </ThemedText>
        <ThemedText type="small" numberOfLines={1} style={styles.bookAuthor}>
          {book.author}
        </ThemedText>
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: AccentColors.success,
                },
              ]}
            />
          </View>
          <ThemedText type="small" style={styles.progressText}>
            {Math.round(progress * 100)}%
          </ThemedText>
        </View>
      </View>
    </AnimatedPressable>
  );
}

function EmptyLibrary({ onImport }: { onImport: () => void }) {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyContainer}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: theme.backgroundDefault },
        ]}
      >
        <Feather name="book-open" size={48} color={theme.tabIconDefault} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        Your library is empty
      </ThemedText>
      <ThemedText type="body" style={styles.emptySubtitle}>
        Import your first book to start reading
      </ThemedText>
      <Pressable
        onPress={onImport}
        style={({ pressed }) => [
          styles.importButton,
          { backgroundColor: AccentColors.primary, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Feather name="plus" size={20} color="#FFFFFF" />
        <ThemedText
          type="body"
          style={[styles.importButtonText, { color: "#FFFFFF" }]}
        >
          Import Book
        </ThemedText>
      </Pressable>
    </View>
  );
}

type FilterType = "all" | "reading" | "finished";

function LibraryHeader({
  onAvatarPress,
  onImportPress,
  avatarIndex,
}: {
  onAvatarPress: () => void;
  onImportPress: () => void;
  avatarIndex: number;
}) {
  const { theme } = useTheme();

  return (
    <View style={styles.customHeader}>
      <Pressable
        onPress={onAvatarPress}
        style={({ pressed }) => [
          styles.avatarButton,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Image
          source={AVATARS[avatarIndex]}
          style={styles.avatarImage}
          resizeMode="cover"
        />
      </Pressable>
      <ThemedText type="h3" style={styles.headerTitle}>
        Library
      </ThemedText>
      <Pressable
        onPress={onImportPress}
        style={({ pressed }) => [
          styles.importHeaderButton,
          { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Feather name="plus" size={20} color={theme.text} />
      </Pressable>
    </View>
  );
}

export default function LibraryScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { books, addBook, updateBook, loading } = useBooks();
  const { profile } = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<"recent" | "title" | "author">("recent");

  const filteredBooks = useMemo(() => {
    let result = [...books];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query)
      );
    }

    if (filter === "reading") {
      result = result.filter(
        (book) => book.currentPage > 0 && book.currentPage < book.totalPages
      );
    } else if (filter === "finished") {
      result = result.filter(
        (book) => book.totalPages > 0 && book.currentPage >= book.totalPages
      );
    }

    result.sort((a, b) => {
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      } else if (sortBy === "author") {
        return a.author.localeCompare(b.author);
      } else {
        return (
          new Date(b.lastReadAt || b.addedAt).getTime() -
          new Date(a.lastReadAt || a.addedAt).getTime()
        );
      }
    });

    return result;
  }, [books, searchQuery, filter, sortBy]);

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "application/epub+zip", "text/plain"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const fileName = file.name || "Untitled";
        const fileExtension = fileName.split(".").pop()?.toLowerCase();

        let format: "pdf" | "epub" | "txt" = "pdf";
        if (fileExtension === "epub") format = "epub";
        else if (fileExtension === "txt") format = "txt";

        const booksDir = `${FileSystem.documentDirectory}books/`;
        const dirInfo = await FileSystem.getInfoAsync(booksDir);
        if (!dirInfo.exists) {
          await FileSystem.makeDirectoryAsync(booksDir, { intermediates: true });
        }

        const newUri = `${booksDir}${Date.now()}_${fileName}`;
        await FileSystem.copyAsync({
          from: file.uri,
          to: newUri,
        });

        const newBook: Book = {
          id: Date.now().toString(),
          title: fileName.replace(/\.[^/.]+$/, ""),
          author: "Unknown Author",
          format,
          uri: newUri,
          totalPages: 5,
          currentPage: 0,
          addedAt: new Date().toISOString(),
          fileSize: file.size || 0,
        };

        await addBook(newBook);
      }
    } catch (error) {
      console.error("Error importing book:", error);
      Alert.alert("Import Failed", "Could not import the selected file.");
    }
  };

  const handleBookPress = (book: Book) => {
    updateBook(book.id, { lastReadAt: new Date().toISOString() });
    navigation.dispatch(
      CommonActions.navigate({
        name: "ReaderTab",
      })
    );
  };

  const handleAvatarPress = () => {
    navigation.dispatch(
      CommonActions.navigate({
        name: "SettingsTab",
      })
    );
  };

  const filterOptions: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "reading", label: "Reading" },
    { key: "finished", label: "Finished" },
  ];

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText type="body">Loading...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LibraryHeader
          onAvatarPress={handleAvatarPress}
          onImportPress={handleImport}
          avatarIndex={profile.avatarIndex}
        />

        <View
          style={[
            styles.searchContainer,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <Feather
            name="search"
            size={20}
            color={theme.tabIconDefault}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search books..."
            placeholderTextColor={theme.tabIconDefault}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery("")}>
              <Feather name="x" size={20} color={theme.tabIconDefault} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          <View style={styles.filterPills}>
            {filterOptions.map((option) => (
              <Pressable
                key={option.key}
                onPress={() => setFilter(option.key)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor:
                      filter === option.key
                        ? AccentColors.primary
                        : theme.backgroundDefault,
                  },
                ]}
              >
                <ThemedText
                  type="small"
                  style={{
                    color: filter === option.key ? "#FFFFFF" : theme.text,
                  }}
                >
                  {option.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={() => {
              const options: Array<"recent" | "title" | "author"> = [
                "recent",
                "title",
                "author",
              ];
              const currentIndex = options.indexOf(sortBy);
              const nextIndex = (currentIndex + 1) % options.length;
              setSortBy(options[nextIndex]);
            }}
            style={[
              styles.sortButton,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <Feather name="sliders" size={16} color={theme.text} />
            <ThemedText type="small" style={styles.sortText}>
              {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}
            </ThemedText>
          </Pressable>
        </View>

        {books.length === 0 ? (
          <EmptyLibrary onImport={handleImport} />
        ) : filteredBooks.length === 0 ? (
          <View style={styles.noResultsContainer}>
            <ThemedText type="body" style={styles.noResultsText}>
              No books found
            </ThemedText>
          </View>
        ) : (
          <View style={styles.booksGrid}>
            {filteredBooks.map((book, index) => (
              <Animated.View
                key={book.id}
                entering={FadeIn.delay(index * 50).duration(300)}
              >
                <BookCard book={book} onPress={() => handleBookPress(book)} />
              </Animated.View>
            ))}
          </View>
        )}
      </ScreenScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: Spacing["4xl"],
  },
  customHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },
  importHeaderButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Platform.OS === "ios" ? Spacing.xs : 0,
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  filterPills: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    gap: Spacing.xs,
  },
  sortText: {
    marginLeft: Spacing.xs,
  },
  booksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CARD_GAP,
  },
  bookCard: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    ...Shadows.card,
  },
  coverContainer: {
    width: "100%",
    aspectRatio: 3 / 4,
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  placeholderCover: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  bookInfo: {
    padding: Spacing.md,
  },
  bookTitle: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  bookAuthor: {
    opacity: 0.7,
    marginBottom: Spacing.sm,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressText: {
    opacity: 0.7,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing["5xl"],
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius["2xl"],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  emptySubtitle: {
    opacity: 0.7,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  importButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  importButtonText: {
    fontWeight: "600",
  },
  noResultsContainer: {
    paddingVertical: Spacing["4xl"],
    alignItems: "center",
  },
  noResultsText: {
    opacity: 0.7,
  },
});
