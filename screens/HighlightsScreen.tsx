import React, { useMemo } from "react";
import { View, StyleSheet, Pressable, FlatList } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useBooks, useBookmarks, useHighlights } from "@/hooks/useStorage";
import { LibraryStackParamList } from "@/navigation/LibraryStackNavigator";
import {
  Spacing,
  BorderRadius,
  HighlightColors,
  AccentColors,
} from "@/constants/theme";
import { Bookmark, Highlight } from "@/constants/storage";
import { useScreenInsets } from "@/hooks/useScreenInsets";

type RoutePropType = RouteProp<LibraryStackParamList, "Highlights">;
type NavigationProp = NativeStackNavigationProp<LibraryStackParamList>;

type ListItem =
  | { type: "bookmark"; data: Bookmark }
  | { type: "highlight"; data: Highlight }
  | { type: "section"; title: string };

function BookmarkItem({
  bookmark,
  onPress,
  onDelete,
}: {
  bookmark: Bookmark;
  onPress: () => void;
  onDelete: () => void;
}) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.itemCard,
        { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={styles.itemIconContainer}>
        <Feather name="bookmark" size={20} color={AccentColors.primary} />
      </View>
      <View style={styles.itemContent}>
        <ThemedText type="body" style={styles.itemTitle}>
          {bookmark.title || `Page ${bookmark.page}`}
        </ThemedText>
        <ThemedText type="small" style={styles.itemMeta}>
          Page {bookmark.page}
        </ThemedText>
      </View>
      <Pressable onPress={onDelete} style={styles.deleteButton}>
        <Feather name="trash-2" size={18} color={AccentColors.error} />
      </Pressable>
    </Pressable>
  );
}

function HighlightItem({
  highlight,
  onPress,
  onDelete,
}: {
  highlight: Highlight;
  onPress: () => void;
  onDelete: () => void;
}) {
  const { theme } = useTheme();

  const highlightColor =
    HighlightColors[highlight.color as keyof typeof HighlightColors];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.itemCard,
        { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View
        style={[styles.highlightBar, { backgroundColor: highlightColor }]}
      />
      <View style={styles.itemContent}>
        <ThemedText
          type="body"
          numberOfLines={3}
          style={[styles.highlightText, { backgroundColor: highlightColor }]}
        >
          {highlight.text}
        </ThemedText>
        {highlight.note ? (
          <ThemedText type="small" style={styles.noteText} numberOfLines={2}>
            {highlight.note}
          </ThemedText>
        ) : null}
        <ThemedText type="small" style={styles.itemMeta}>
          Page {highlight.page}
        </ThemedText>
      </View>
      <Pressable onPress={onDelete} style={styles.deleteButton}>
        <Feather name="trash-2" size={18} color={AccentColors.error} />
      </Pressable>
    </Pressable>
  );
}

export default function HighlightsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { bookId } = route.params;
  const { paddingTop, paddingBottom } = useScreenInsets();

  const { getBook, books } = useBooks();
  const { bookmarks, removeBookmark } = useBookmarks(bookId);
  const { highlights, removeHighlight } = useHighlights(bookId);

  const book = useMemo(() => getBook(bookId), [bookId, books]);

  const listData: ListItem[] = useMemo(() => {
    const items: ListItem[] = [];

    if (bookmarks.length > 0) {
      items.push({ type: "section", title: "Bookmarks" });
      bookmarks
        .sort((a, b) => a.page - b.page)
        .forEach((bookmark) => {
          items.push({ type: "bookmark", data: bookmark });
        });
    }

    if (highlights.length > 0) {
      items.push({ type: "section", title: "Highlights" });
      highlights
        .sort((a, b) => a.page - b.page)
        .forEach((highlight) => {
          items.push({ type: "highlight", data: highlight });
        });
    }

    return items;
  }, [bookmarks, highlights]);

  const handleItemPress = (page: number) => {
    navigation.navigate("Reader", { bookId });
  };

  const renderItem = ({ item }: { item: ListItem }) => {
    if (item.type === "section") {
      return (
        <View style={styles.sectionHeader}>
          <ThemedText type="h4">{item.title}</ThemedText>
        </View>
      );
    }

    if (item.type === "bookmark") {
      return (
        <BookmarkItem
          bookmark={item.data}
          onPress={() => handleItemPress(item.data.page)}
          onDelete={() => removeBookmark(item.data.id)}
        />
      );
    }

    return (
      <HighlightItem
        highlight={item.data}
        onPress={() => handleItemPress(item.data.page)}
        onDelete={() => removeHighlight(item.data.id)}
      />
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: theme.backgroundDefault },
        ]}
      >
        <Feather name="bookmark" size={48} color={theme.tabIconDefault} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        No annotations yet
      </ThemedText>
      <ThemedText type="body" style={styles.emptySubtitle}>
        Your bookmarks and highlights will appear here
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={listData}
        renderItem={renderItem}
        keyExtractor={(item, index) => {
          if (item.type === "section") return `section-${item.title}`;
          return item.data.id;
        }}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop, paddingBottom },
          listData.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
  },
  emptyListContent: {
    flex: 1,
  },
  sectionHeader: {
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  itemIconContainer: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  highlightBar: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  highlightText: {
    marginBottom: Spacing.sm,
    padding: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  noteText: {
    fontStyle: "italic",
    opacity: 0.8,
    marginBottom: Spacing.sm,
  },
  itemMeta: {
    opacity: 0.6,
  },
  deleteButton: {
    padding: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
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
  },
});
