import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LibraryScreen from "@/screens/LibraryScreen";
import BookDetailScreen from "@/screens/BookDetailScreen";
import HighlightsScreen from "@/screens/HighlightsScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type LibraryStackParamList = {
  Library: undefined;
  BookDetail: { bookId: string };
  Highlights: { bookId: string };
};

const Stack = createNativeStackNavigator<LibraryStackParamList>();

export default function LibraryStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          headerTitle: () => <HeaderTitle title="PageTurn" />,
        }}
      />
      <Stack.Screen
        name="BookDetail"
        component={BookDetailScreen}
        options={{
          headerTitle: "Book Details",
        }}
      />
      <Stack.Screen
        name="Highlights"
        component={HighlightsScreen}
        options={{
          headerTitle: "Highlights",
        }}
      />
    </Stack.Navigator>
  );
}
