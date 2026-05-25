import { Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";
import type { ComponentType } from "react";
import { CalendarDays, Home, Trees, User } from "lucide-react-native";
import { GuardedScreen } from "@/src/components/layout/GuardedScreen";

type IconComponent = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

function TabIcon({ Icon, color, focused }: { Icon: IconComponent; color: string; focused: boolean }) {
  return (
    <View style={[styles.tabIconWrap, focused && styles.activeTabIconWrap]}>
      <Icon
        size={21}
        color={focused ? "#14532D" : color}
        strokeWidth={focused ? 2.8 : 2.25}
      />
    </View>
  );
}

export default function WorkerLayout() {
  return (
    <GuardedScreen mode="worker-active">
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "#14532D",
          tabBarInactiveTintColor: "#78716C",
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarStyle: styles.tabBar,
          headerTitleStyle: { fontWeight: "800" },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={Home} color={color} focused={focused} />,
          }}
        />

        <Tabs.Screen
          name="schedules"
          options={{
            title: "Jadwal",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={CalendarDays} color={color} focused={focused} />,
          }}
        />

        <Tabs.Screen
          name="trees"
          options={{
            title: "Pohon",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={Trees} color={color} focused={focused} />,
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "Profil",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={User} color={color} focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="condition-report"
          options={{
            href: null,
            title: "Laporan Kondisi",
            headerTitle: "Laporan Kondisi",
          }}
        />
      </Tabs>
    </GuardedScreen>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    minHeight: 68,
    paddingTop: 8,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: "#E7E5E4",
    backgroundColor: "#FFFFFF",
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: "900",
  },
  tabIconWrap: {
    minWidth: 48,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  activeTabIconWrap: {
    backgroundColor: "#ECFDF5",
  },
});
