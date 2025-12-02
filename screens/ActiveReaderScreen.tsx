import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Dimensions,
  Modal,
  ScrollView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";
import Slider from "@react-native-community/slider";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useBooks, useBookmarks, useReadingSettings } from "@/hooks/useStorage";
import {
  Spacing,
  BorderRadius,
  ReadingThemes,
  AccentColors,
  Fonts,
} from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const SAMPLE_PAGES = [
  `Chapter 1: The Beginning

The sun was setting over the distant mountains, casting long shadows across the valley below. Sarah stood at the window of her small apartment, watching as the day faded into twilight.

She had always loved this time of day, when the world seemed to pause and take a breath before the business of night began. The golden light painted everything in warm hues, softening the harsh edges of the city skyline.

In her hands, she held the letter that had arrived that morning. She had read it three times already, but the words still seemed unreal. After all these years, the truth was finally coming to light.`,

  `The letter had been written by her grandmother, dated just weeks before she had passed away. In it, she spoke of secrets kept for decades, of promises made and broken, of a legacy that would change everything Sarah thought she knew about her family.

"My dearest granddaughter," it began, "if you are reading this, then I am no longer with you. I have carried a burden for too long, and it is time for you to know the truth."

Sarah's heart raced as she continued reading. Each sentence revealed another piece of the puzzle she had been trying to solve since childhood.`,

  `The night air grew cold as Sarah continued to read by lamplight. Outside, the city had come alive with its usual evening sounds - distant traffic, the occasional siren, the murmur of people heading home from work.

But she was oblivious to it all, lost in the world her grandmother's words had opened up. A world of hidden identities, of dangerous secrets, of love that had survived against all odds.

When she finally looked up from the pages, hours had passed. The moon hung high in the sky, casting silver light through her window.`,

  `The next morning, Sarah woke with a sense of purpose she hadn't felt in years. She knew what she had to do. The letter had mentioned a key, hidden in a place only she would know to look.

She dressed quickly and grabbed her bag, her mind racing with possibilities. If what her grandmother had written was true, then somewhere in this city was proof of everything - proof that could change not just her life, but the lives of many others.

The journey ahead would be dangerous, she knew. But she also knew she couldn't turn back now.`,

  `As she stepped out onto the busy street, Sarah felt the weight of her grandmother's legacy settling on her shoulders. It was a burden, yes, but also a gift - a chance to right the wrongs of the past.

She took a deep breath and began walking toward the train station. The morning sun was bright and clear, a perfect day for new beginnings.

Whatever secrets awaited her, she was ready to face them. For her grandmother, for her family, and for the truth that had been hidden for far too long.

To be continued...`,
];

function SettingsModal({
  visible,
  onClose,
  settings,
  onUpdateSettings,
}: {
  visible: boolean;
  onClose: () => void;
  settings: any;
  onUpdateSettings: (updates: any) => void;
}) {
  const readingTheme = ReadingThemes[settings.theme as keyof typeof ReadingThemes];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: readingTheme.background },
          ]}
        >
          <View style={styles.modalHeader}>
            <Pressable onPress={onClose}>
              <ThemedText
                type="body"
                style={[styles.modalHeaderButton, { color: AccentColors.primary }]}
              >
                Done
              </ThemedText>
            </Pressable>
            <ThemedText type="h4" style={{ color: readingTheme.text }}>
              Reading Settings
            </ThemedText>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.modalScrollContent}
          >
            <View style={styles.settingSection}>
              <ThemedText
                type="body"
                style={[styles.settingLabel, { color: readingTheme.text }]}
              >
                Theme
              </ThemedText>
              <View style={styles.themeOptions}>
                {(["light", "sepia", "dark"] as const).map((themeOption) => (
                  <Pressable
                    key={themeOption}
                    onPress={() => onUpdateSettings({ theme: themeOption })}
                    style={[
                      styles.themeButton,
                      {
                        backgroundColor: ReadingThemes[themeOption].background,
                        borderColor:
                          settings.theme === themeOption
                            ? AccentColors.primary
                            : "rgba(128, 128, 128, 0.3)",
                        borderWidth: settings.theme === themeOption ? 2 : 1,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{ color: ReadingThemes[themeOption].text }}
                    >
                      {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.settingSection}>
              <View style={styles.settingHeader}>
                <ThemedText
                  type="body"
                  style={[styles.settingLabel, { color: readingTheme.text }]}
                >
                  Font Size
                </ThemedText>
                <ThemedText
                  type="small"
                  style={{ color: readingTheme.text, opacity: 0.7 }}
                >
                  {settings.fontSize}px
                </ThemedText>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={14}
                maximumValue={24}
                step={1}
                value={settings.fontSize}
                onValueChange={(value) => onUpdateSettings({ fontSize: value })}
                minimumTrackTintColor={AccentColors.primary}
                maximumTrackTintColor={readingTheme.ui}
                thumbTintColor={AccentColors.primary}
              />
            </View>

            <View style={styles.settingSection}>
              <ThemedText
                type="body"
                style={[styles.settingLabel, { color: readingTheme.text }]}
              >
                Font Family
              </ThemedText>
              <View style={styles.fontOptions}>
                {(["serif", "sans", "system"] as const).map((fontOption) => (
                  <Pressable
                    key={fontOption}
                    onPress={() => onUpdateSettings({ fontFamily: fontOption })}
                    style={[
                      styles.fontButton,
                      {
                        backgroundColor:
                          settings.fontFamily === fontOption
                            ? AccentColors.primary
                            : readingTheme.ui,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{
                        color:
                          settings.fontFamily === fontOption
                            ? "#FFFFFF"
                            : readingTheme.text,
                        fontFamily:
                          fontOption === "serif"
                            ? Fonts?.serif
                            : fontOption === "sans"
                            ? Fonts?.sans
                            : undefined,
                      }}
                    >
                      {fontOption.charAt(0).toUpperCase() + fontOption.slice(1)}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.settingSection}>
              <View style={styles.settingHeader}>
                <ThemedText
                  type="body"
                  style={[styles.settingLabel, { color: readingTheme.text }]}
                >
                  Line Spacing
                </ThemedText>
                <ThemedText
                  type="small"
                  style={{ color: readingTheme.text, opacity: 0.7 }}
                >
                  {settings.lineSpacing.toFixed(1)}
                </ThemedText>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={1.4}
                maximumValue={2.0}
                step={0.1}
                value={settings.lineSpacing}
                onValueChange={(value) => onUpdateSettings({ lineSpacing: value })}
                minimumTrackTintColor={AccentColors.primary}
                maximumTrackTintColor={readingTheme.ui}
                thumbTintColor={AccentColors.primary}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function NoBookSelected({ onGoToLibrary }: { onGoToLibrary: () => void }) {
  const { theme } = useTheme();

  return (
    <ThemedView style={styles.noBookContainer}>
      <View
        style={[
          styles.noBookIconContainer,
          { backgroundColor: theme.backgroundDefault },
        ]}
      >
        <Feather name="book-open" size={48} color={theme.tabIconDefault} />
      </View>
      <ThemedText type="h3" style={styles.noBookTitle}>
        No Book Selected
      </ThemedText>
      <ThemedText type="body" style={styles.noBookSubtitle}>
        Select a book from your library to start reading
      </ThemedText>
      <Pressable
        onPress={onGoToLibrary}
        style={({ pressed }) => [
          styles.goToLibraryButton,
          { backgroundColor: AccentColors.primary, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Feather name="book-open" size={20} color="#FFFFFF" />
        <ThemedText type="body" style={[styles.goToLibraryText, { color: "#FFFFFF" }]}>
          Go to Library
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

function useTheme() {
  const { theme, isDark } = require("@/hooks/useTheme").useTheme();
  return { theme, isDark };
}

export default function ActiveReaderScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const { books, updateBook } = useBooks();
  const { bookmarks, addBookmark, removeBookmark, isPageBookmarked } = useBookmarks();
  const { settings, updateSettings } = useReadingSettings();

  const currentBook = useMemo(() => {
    return books.find((b) => b.lastReadAt) || books[0];
  }, [books]);

  const [currentPage, setCurrentPage] = useState(1);
  const [showControls, setShowControls] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const controlsOpacity = useSharedValue(0);

  const readingTheme = ReadingThemes[settings.theme as keyof typeof ReadingThemes];

  const marginHorizontal = useMemo(() => {
    switch (settings.marginSize) {
      case "small":
        return Spacing.md;
      case "large":
        return Spacing["3xl"];
      default:
        return Spacing.xl;
    }
  }, [settings.marginSize]);

  const fontFamily = useMemo(() => {
    switch (settings.fontFamily) {
      case "serif":
        return Fonts?.serif;
      case "sans":
        return Fonts?.sans;
      default:
        return undefined;
    }
  }, [settings.fontFamily]);

  useEffect(() => {
    if (currentBook) {
      setCurrentPage(currentBook.currentPage || 1);
    }
  }, [currentBook?.id]);

  const toggleControls = useCallback(() => {
    const newValue = !showControls;
    setShowControls(newValue);
    controlsOpacity.value = withTiming(newValue ? 1 : 0, { duration: 200 });
  }, [showControls, controlsOpacity]);

  const totalPages = SAMPLE_PAGES.length;

  const goToPage = useCallback(
    (page: number) => {
      if (!currentBook) return;
      const validPage = Math.max(1, Math.min(page, totalPages));
      setCurrentPage(validPage);
      updateBook(currentBook.id, {
        currentPage: validPage,
        lastReadAt: new Date().toISOString(),
      });
    },
    [currentBook, totalPages, updateBook]
  );

  const nextPage = useCallback(() => {
    goToPage(currentPage + 1);
  }, [currentPage, goToPage]);

  const prevPage = useCallback(() => {
    goToPage(currentPage - 1);
  }, [currentPage, goToPage]);

  const toggleBookmark = useCallback(() => {
    if (!currentBook) return;
    if (isPageBookmarked(currentPage)) {
      const bookmark = bookmarks.find(
        (b) => b.bookId === currentBook.id && b.page === currentPage
      );
      if (bookmark) {
        removeBookmark(bookmark.id);
      }
    } else {
      addBookmark({
        id: Date.now().toString(),
        bookId: currentBook.id,
        page: currentPage,
        createdAt: new Date().toISOString(),
      });
    }
  }, [currentBook, currentPage, bookmarks, isPageBookmarked, addBookmark, removeBookmark]);

  const handleGoToLibrary = useCallback(() => {
    navigation.dispatch(
      CommonActions.navigate({
        name: "LibraryTab",
      })
    );
  }, [navigation]);

  const handleSettingsUpdate = useCallback(
    (updates: any) => {
      updateSettings(updates);
    },
    [updateSettings]
  );

  const tap = Gesture.Tap().onEnd((event) => {
    const { x } = event;
    const leftZone = SCREEN_WIDTH * 0.25;
    const rightZone = SCREEN_WIDTH * 0.75;

    if (x < leftZone) {
      runOnJS(prevPage)();
    } else if (x > rightZone) {
      runOnJS(nextPage)();
    } else {
      runOnJS(toggleControls)();
    }
  });

  const controlsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
    pointerEvents: controlsOpacity.value > 0.5 ? "auto" : "none",
  }));

  if (!currentBook || books.length === 0) {
    return <NoBookSelected onGoToLibrary={handleGoToLibrary} />;
  }

  const progress = currentPage / totalPages;
  const pageContent = SAMPLE_PAGES[currentPage - 1] || SAMPLE_PAGES[0];

  return (
    <View
      style={[styles.container, { backgroundColor: readingTheme.background }]}
    >
      <GestureDetector gesture={tap}>
        <View style={styles.contentArea}>
          <ScrollView
            style={styles.textScroll}
            contentContainerStyle={[
              styles.textContent,
              {
                paddingHorizontal: marginHorizontal,
                paddingTop: insets.top + Spacing.xl,
                paddingBottom: insets.bottom + Spacing["4xl"],
              },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <ThemedText
              style={[
                styles.readingText,
                {
                  color: readingTheme.text,
                  fontSize: settings.fontSize,
                  lineHeight: settings.fontSize * settings.lineSpacing,
                  fontFamily,
                },
              ]}
            >
              {pageContent}
            </ThemedText>
          </ScrollView>
        </View>
      </GestureDetector>

      <Animated.View
        style={[
          styles.headerOverlay,
          { paddingTop: insets.top },
          controlsAnimatedStyle,
        ]}
      >
        <View style={[styles.header, { backgroundColor: "rgba(0, 0, 0, 0.7)" }]}>
          <View style={styles.headerButton} />
          <ThemedText type="body" style={styles.headerTitle} numberOfLines={1}>
            {currentBook.title}
          </ThemedText>
          <Pressable
            onPress={() => setShowSettings(true)}
            style={styles.headerButton}
          >
            <Feather name="type" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.footerOverlay,
          { paddingBottom: insets.bottom + Spacing.md },
          controlsAnimatedStyle,
        ]}
      >
        <View style={[styles.footer, { backgroundColor: "rgba(0, 0, 0, 0.7)" }]}>
          <Pressable onPress={toggleBookmark} style={styles.footerButton}>
            <Feather
              name="bookmark"
              size={22}
              color={
                isPageBookmarked(currentPage) ? AccentColors.warning : "#FFFFFF"
              }
            />
          </Pressable>
          <View style={styles.progressContainer}>
            <Slider
              style={styles.progressSlider}
              minimumValue={1}
              maximumValue={totalPages}
              step={1}
              value={currentPage}
              onSlidingComplete={(value) => goToPage(Math.round(value))}
              minimumTrackTintColor="#FFFFFF"
              maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
              thumbTintColor="#FFFFFF"
            />
            <ThemedText type="small" style={styles.progressText}>
              Page {currentPage} of {totalPages} ({Math.round(progress * 100)}%)
            </ThemedText>
          </View>
        </View>
      </Animated.View>

      <SettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={handleSettingsUpdate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
  },
  textScroll: {
    flex: 1,
  },
  textContent: {
    flexGrow: 1,
  },
  readingText: {
    textAlign: "left",
  },
  headerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: "#FFFFFF",
    marginHorizontal: Spacing.sm,
    fontWeight: "500",
  },
  footerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  footerButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  progressContainer: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  progressSlider: {
    width: "100%",
    height: 30,
  },
  progressText: {
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: -Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(128, 128, 128, 0.3)",
  },
  modalHeaderButton: {
    fontWeight: "500",
  },
  modalContent: {
    flex: 1,
  },
  modalScrollContent: {
    padding: Spacing.xl,
  },
  settingSection: {
    marginBottom: Spacing.xl,
  },
  settingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingLabel: {
    fontWeight: "500",
    marginBottom: Spacing.md,
  },
  themeOptions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  themeButton: {
    flex: 1,
    paddingVertical: Spacing.lg,
    alignItems: "center",
    borderRadius: BorderRadius.md,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  fontOptions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  fontButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderRadius: BorderRadius.md,
  },
  noBookContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  noBookIconContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius["2xl"],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  noBookTitle: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  noBookSubtitle: {
    opacity: 0.7,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  goToLibraryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  goToLibraryText: {
    fontWeight: "600",
  },
});
