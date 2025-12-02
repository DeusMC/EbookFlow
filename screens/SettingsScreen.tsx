import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  TextInput,
  Alert,
  Linking,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import Constants from "expo-constants";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useUserProfile, useReadingSettings, useBooks } from "@/hooks/useStorage";
import {
  Spacing,
  BorderRadius,
  AccentColors,
  ReadingThemes,
} from "@/constants/theme";

const AVATARS = [
  require("../assets/images/avatars/open-book.png"),
  require("../assets/images/avatars/reading-person.png"),
  require("../assets/images/avatars/stacked-books.png"),
];

function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { theme } = useTheme();

  return (
    <View style={styles.section}>
      <ThemedText type="small" style={styles.sectionTitle}>
        {title}
      </ThemedText>
      <View
        style={[styles.sectionContent, { backgroundColor: theme.backgroundDefault }]}
      >
        {children}
      </View>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  showArrow = false,
  destructive = false,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  showArrow?: boolean;
  destructive?: boolean;
}) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.settingsRow,
        { opacity: pressed && onPress ? 0.7 : 1 },
      ]}
    >
      <Feather
        name={icon as any}
        size={20}
        color={destructive ? AccentColors.error : theme.tabIconDefault}
        style={styles.rowIcon}
      />
      <ThemedText
        type="body"
        style={[
          styles.rowLabel,
          destructive && { color: AccentColors.error },
        ]}
      >
        {label}
      </ThemedText>
      {value ? (
        <ThemedText type="small" style={styles.rowValue}>
          {value}
        </ThemedText>
      ) : null}
      {showArrow ? (
        <Feather name="chevron-right" size={20} color={theme.tabIconDefault} />
      ) : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { theme } = useTheme();
  const { profile, updateProfile } = useUserProfile();
  const { settings, updateSettings } = useReadingSettings();
  const { books } = useBooks();
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(profile.displayName);

  const appVersion = Constants.expoConfig?.version || "1.0.0";

  const handleAvatarPress = () => {
    const nextIndex = (profile.avatarIndex + 1) % AVATARS.length;
    updateProfile({ avatarIndex: nextIndex });
  };

  const handleNameSave = () => {
    if (nameValue.trim()) {
      updateProfile({ displayName: nameValue.trim() });
    }
    setEditingName(false);
  };

  const handleThemeChange = () => {
    const themes: Array<"light" | "sepia" | "dark"> = ["light", "sepia", "dark"];
    const currentIndex = themes.indexOf(settings.theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    updateSettings({ theme: themes[nextIndex] });
  };

  const handleFontChange = () => {
    const fonts: Array<"serif" | "sans" | "system"> = ["serif", "sans", "system"];
    const currentIndex = fonts.indexOf(settings.fontFamily);
    const nextIndex = (currentIndex + 1) % fonts.length;
    updateSettings({ fontFamily: fonts[nextIndex] });
  };

  const handleFontSizeChange = () => {
    const sizes = [14, 16, 18, 20, 22, 24];
    const currentIndex = sizes.indexOf(settings.fontSize);
    const nextIndex = (currentIndex + 1) % sizes.length;
    updateSettings({ fontSize: sizes[nextIndex] });
  };

  const calculateCacheSize = async (): Promise<string> => {
    try {
      const booksDir = `${FileSystem.documentDirectory}books/`;
      const dirInfo = await FileSystem.getInfoAsync(booksDir);
      if (dirInfo.exists) {
        const files = await FileSystem.readDirectoryAsync(booksDir);
        let totalSize = 0;
        for (const file of files) {
          const fileInfo = await FileSystem.getInfoAsync(`${booksDir}${file}`);
          if (fileInfo.exists && "size" in fileInfo) {
            totalSize += fileInfo.size || 0;
          }
        }
        if (totalSize < 1024) return `${totalSize} B`;
        if (totalSize < 1024 * 1024) return `${(totalSize / 1024).toFixed(1)} KB`;
        return `${(totalSize / (1024 * 1024)).toFixed(1)} MB`;
      }
      return "0 B";
    } catch {
      return "Unknown";
    }
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "This will remove all downloaded books from your device. Your reading progress and bookmarks will be preserved.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            try {
              const booksDir = `${FileSystem.documentDirectory}books/`;
              await FileSystem.deleteAsync(booksDir, { idempotent: true });
              Alert.alert("Success", "Cache cleared successfully.");
            } catch (error) {
              Alert.alert("Error", "Failed to clear cache.");
            }
          },
        },
      ]
    );
  };

  const handlePrivacyPress = () => {
    Linking.openURL("https://example.com/privacy");
  };

  const handleTermsPress = () => {
    Linking.openURL("https://example.com/terms");
  };

  return (
    <ScreenScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileSection}>
        <Pressable onPress={handleAvatarPress} style={styles.avatarContainer}>
          <Image
            source={AVATARS[profile.avatarIndex]}
            style={styles.avatar}
            resizeMode="cover"
          />
          <View
            style={[
              styles.avatarBadge,
              { backgroundColor: AccentColors.primary },
            ]}
          >
            <Feather name="edit-2" size={12} color="#FFFFFF" />
          </View>
        </Pressable>
        {editingName ? (
          <View style={styles.nameInputContainer}>
            <TextInput
              style={[
                styles.nameInput,
                { color: theme.text, backgroundColor: theme.backgroundDefault },
              ]}
              value={nameValue}
              onChangeText={setNameValue}
              onBlur={handleNameSave}
              onSubmitEditing={handleNameSave}
              autoFocus
              placeholder="Your name"
              placeholderTextColor={theme.tabIconDefault}
            />
          </View>
        ) : (
          <Pressable onPress={() => setEditingName(true)}>
            <ThemedText type="h3" style={styles.displayName}>
              {profile.displayName}
            </ThemedText>
            <ThemedText type="small" style={styles.tapToEdit}>
              Tap to edit
            </ThemedText>
          </Pressable>
        )}
      </View>

      <View style={styles.statsRow}>
        <View
          style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <ThemedText type="h3">{books.length}</ThemedText>
          <ThemedText type="small" style={styles.statLabel}>
            Books
          </ThemedText>
        </View>
        <View
          style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <ThemedText type="h3">
            {books.filter((b) => b.currentPage > 0 && b.currentPage < b.totalPages).length}
          </ThemedText>
          <ThemedText type="small" style={styles.statLabel}>
            Reading
          </ThemedText>
        </View>
        <View
          style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}
        >
          <ThemedText type="h3">
            {books.filter((b) => b.totalPages > 0 && b.currentPage >= b.totalPages).length}
          </ThemedText>
          <ThemedText type="small" style={styles.statLabel}>
            Finished
          </ThemedText>
        </View>
      </View>

      <SettingsSection title="READING DEFAULTS">
        <SettingsRow
          icon="sun"
          label="Default Theme"
          value={settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)}
          onPress={handleThemeChange}
          showArrow
        />
        <View style={styles.divider} />
        <SettingsRow
          icon="type"
          label="Default Font"
          value={settings.fontFamily.charAt(0).toUpperCase() + settings.fontFamily.slice(1)}
          onPress={handleFontChange}
          showArrow
        />
        <View style={styles.divider} />
        <SettingsRow
          icon="maximize-2"
          label="Default Size"
          value={`${settings.fontSize}px`}
          onPress={handleFontSizeChange}
          showArrow
        />
      </SettingsSection>

      <SettingsSection title="STORAGE">
        <SettingsRow
          icon="hard-drive"
          label="Books Imported"
          value={`${books.length} books`}
        />
        <View style={styles.divider} />
        <SettingsRow
          icon="trash-2"
          label="Clear Cache"
          onPress={handleClearCache}
          destructive
        />
      </SettingsSection>

      <SettingsSection title="ABOUT">
        <SettingsRow icon="info" label="Version" value={appVersion} />
        <View style={styles.divider} />
        <SettingsRow
          icon="shield"
          label="Privacy Policy"
          onPress={handlePrivacyPress}
          showArrow
        />
        <View style={styles.divider} />
        <SettingsRow
          icon="file-text"
          label="Terms of Service"
          onPress={handleTermsPress}
          showArrow
        />
      </SettingsSection>

      <View style={styles.footer}>
        <ThemedText type="small" style={styles.footerText}>
          PageTurn - Your Personal Reading Companion
        </ThemedText>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: Spacing["4xl"],
  },
  profileSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius["2xl"],
  },
  avatarBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  nameInputContainer: {
    width: "100%",
    paddingHorizontal: Spacing["3xl"],
  },
  nameInput: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  displayName: {
    textAlign: "center",
  },
  tapToEdit: {
    textAlign: "center",
    opacity: 0.6,
    marginTop: Spacing.xs,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  statLabel: {
    opacity: 0.7,
    marginTop: Spacing.xs,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    opacity: 0.6,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  sectionContent: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  rowIcon: {
    marginRight: Spacing.md,
  },
  rowLabel: {
    flex: 1,
  },
  rowValue: {
    opacity: 0.6,
    marginRight: Spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(128, 128, 128, 0.2)",
    marginLeft: Spacing.lg + 20 + Spacing.md,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  footerText: {
    opacity: 0.5,
  },
});
