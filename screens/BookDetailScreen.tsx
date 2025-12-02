import React, { useMemo } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp, CommonActions } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as FileSystem from "expo-file-system";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useBooks, useBookmarks, useHighlights } from "@/hooks/useStorage";
import { LibraryStackParamList } from "@/navigation/LibraryStackNavigator";
import {
  Spacing,
  BorderRadius,
  AccentColors,
  Shadows,
} from "@/constants/theme";

type RoutePropType = RouteProp<LibraryStackParamList, "BookDetail">;
type NavigationProp = NativeStackNavigationProp<LibraryStackParamList>;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BookDetailScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { bookId } = route.params;

  const { getBook, deleteBook, updateBook, books } = useBooks();
  const { bookmarks } = useBookmarks(bookId);
  const { highlights } = useHighlights(bookId);

  const book = useMemo(() => getBook(bookId), [bookId, books]);

  if (!book) {
    return (
      <ThemedView style={styles.errorContainer}>
        <ThemedText type="body">Book not found</ThemedText>
      </ThemedView>
    );
  }

  const progress =
    book.totalPages > 0 ? book.currentPage / book.totalPages : 0;
  const isStarted = book.currentPage > 0;

  const handleReadPress = () => {
    updateBook(bookId, { lastReadAt: new Date().toISOString() });
    navigation.dispatch(
      CommonActions.navigate({
        name: "ReaderTab",
      })
    );
  };

  const handleHighlightsPress = () => {
    navigation.navigate("Highlights", { bookId });
  };

  const handleDeletePress = () => {
    Alert.alert(
      "Delete Book",
      `Are you sure you want to delete "${book.title}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await FileSystem.deleteAsync(book.uri, { idempotent: true });
              await deleteBook(bookId);
              navigation.goBack();
            } catch (error) {
              console.error("Error deleting book:", error);
              Alert.alert("Error", "Could not delete the book.");
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.coverSection}>
        {book.coverUri ? (
          <Image
            source={{ uri: book.coverUri }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.placeholderCover,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <Feather name="book" size={64} color={theme.tabIconDefault} />
          </View>
        )}
      </View>

      <View style={styles.infoSection}>
        <ThemedText type="h2" style={styles.title}>
          {book.title}
        </ThemedText>
        <ThemedText type="body" style={styles.author}>
          {book.author}
        </ThemedText>

        <View style={styles.badgeRow}>
          <View
            style={[styles.badge, { backgroundColor: theme.backgroundDefault }]}
          >
            <ThemedText type="small" style={styles.badgeText}>
              {book.format.toUpperCase()}
            </ThemedText>
          </View>
          <View
            style={[styles.badge, { backgroundColor: theme.backgroundDefault }]}
          >
            <ThemedText type="small" style={styles.badgeText}>
              {book.totalPages} pages
            </ThemedText>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <ThemedText type="body" style={styles.progressLabel}>
              Reading Progress
            </ThemedText>
            <ThemedText type="body" style={styles.progressValue}>
              {Math.round(progress * 100)}%
            </ThemedText>
          </View>
          <View
            style={[
              styles.progressBar,
              { backgroundColor: theme.backgroundDefault },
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
          <ThemedText type="small" style={styles.pageInfo}>
            Page {book.currentPage} of {book.totalPages}
          </ThemedText>
        </View>

        <Button onPress={handleReadPress} style={styles.readButton}>
          {isStarted ? "Continue Reading" : "Start Reading"}
        </Button>

        <View style={styles.statsRow}>
          <Pressable
            onPress={handleHighlightsPress}
            style={[
              styles.statCard,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <Feather
              name="bookmark"
              size={20}
              color={AccentColors.primary}
            />
            <ThemedText type="h4" style={styles.statNumber}>
              {bookmarks.length}
            </ThemedText>
            <ThemedText type="small" style={styles.statLabel}>
              Bookmarks
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={handleHighlightsPress}
            style={[
              styles.statCard,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <Feather
              name="edit-3"
              size={20}
              color={AccentColors.warning}
            />
            <ThemedText type="h4" style={styles.statNumber}>
              {highlights.length}
            </ThemedText>
            <ThemedText type="small" style={styles.statLabel}>
              Highlights
            </ThemedText>
          </Pressable>
        </View>

        <View
          style={[
            styles.detailsCard,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <ThemedText type="h4" style={styles.detailsTitle}>
            File Information
          </ThemedText>
          <View style={styles.detailRow}>
            <ThemedText type="small" style={styles.detailLabel}>
              File Size
            </ThemedText>
            <ThemedText type="small">
              {formatFileSize(book.fileSize)}
            </ThemedText>
          </View>
          <View style={styles.detailRow}>
            <ThemedText type="small" style={styles.detailLabel}>
              Added
            </ThemedText>
            <ThemedText type="small">{formatDate(book.addedAt)}</ThemedText>
          </View>
          {book.lastReadAt ? (
            <View style={styles.detailRow}>
              <ThemedText type="small" style={styles.detailLabel}>
                Last Read
              </ThemedText>
              <ThemedText type="small">
                {formatDate(book.lastReadAt)}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={handleDeletePress}
          style={({ pressed }) => [
            styles.deleteButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Feather name="trash-2" size={18} color={AccentColors.error} />
          <ThemedText
            type="body"
            style={[styles.deleteButtonText, { color: AccentColors.error }]}
          >
            Delete Book
          </ThemedText>
        </Pressable>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: Spacing["4xl"],
  },
  coverSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  coverImage: {
    width: 180,
    height: 270,
    borderRadius: BorderRadius.md,
    ...Shadows.card,
  },
  placeholderCover: {
    width: 180,
    height: 270,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.card,
  },
  infoSection: {
    alignItems: "center",
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  author: {
    opacity: 0.7,
    marginBottom: Spacing.lg,
  },
  badgeRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    opacity: 0.7,
  },
  progressSection: {
    width: "100%",
    marginBottom: Spacing.xl,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  progressLabel: {
    fontWeight: "500",
  },
  progressValue: {
    fontWeight: "600",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: Spacing.xs,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  pageInfo: {
    opacity: 0.7,
  },
  readButton: {
    width: "100%",
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    width: "100%",
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  statNumber: {
    marginTop: Spacing.sm,
  },
  statLabel: {
    opacity: 0.7,
    marginTop: Spacing.xs,
  },
  detailsCard: {
    width: "100%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  detailsTitle: {
    marginBottom: Spacing.md,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(128, 128, 128, 0.2)",
  },
  detailLabel: {
    opacity: 0.7,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  deleteButtonText: {
    fontWeight: "500",
  },
});
