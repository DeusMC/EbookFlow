import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ActiveReaderScreen from "@/screens/ActiveReaderScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type ReaderStackParamList = {
  ActiveReader: undefined;
};

const Stack = createNativeStackNavigator<ReaderStackParamList>();

export default function ReaderStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="ActiveReader"
        component={ActiveReaderScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}
