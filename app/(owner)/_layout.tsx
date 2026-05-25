import { Tabs, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import type { ComponentType } from "react";
import { BarChart3, CalendarDays, ClipboardList, Home, Trees, User } from "lucide-react-native";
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

function resetTo(path: string) {
  return {
    tabPress: (event: { preventDefault: () => void }) => {
      event.preventDefault();
      router.replace(path as never);
    },
  };
}

export default function OwnerLayout() {
  return (
    <GuardedScreen mode="owner">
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
          listeners={resetTo("/(owner)/dashboard")}
        />

        <Tabs.Screen
          name="trees"
          options={{
            title: "Pohon",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={Trees} color={color} focused={focused} />,
          }}
          listeners={resetTo("/(owner)/trees")}
        />

        <Tabs.Screen
          name="schedules"
          options={{
            title: "Jadwal",
            headerShown: false,
            href: "/(owner)/schedules",
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={CalendarDays} color={color} focused={focused} />,
          }}
          listeners={resetTo("/(owner)/schedules")}
        />

        <Tabs.Screen
          name="activities"
          options={{
            title: "Laporan",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={BarChart3} color={color} focused={focused} />,
          }}
          listeners={resetTo("/(owner)/activities")}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "Profil",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={User} color={color} focused={focused} />,
          }}
          listeners={resetTo("/(owner)/profile")}
        />

        <Tabs.Screen
          name="sops"
          options={{
            href: null,
            title: "SOP Perawatan",
            headerShown: false,
            tabBarIcon: ({ color, focused }) => <TabIcon Icon={ClipboardList} color={color} focused={focused} />,
          }}
        />


        <Tabs.Screen
          name="harvests/index"
          options={{
            href: null,
            title: "Estimasi Panen",
            headerTitle: "Estimasi Panen",
          }}
        />

        <Tabs.Screen
          name="farm-profile"
          options={{
            href: null,
            title: "Kebun",
            headerTitle: "Data Kebun",
          }}
        />

        <Tabs.Screen
          name="attention-trees"
          options={{
            href: null,
            title: "Pohon Butuh Perhatian",
            headerTitle: "Pohon Butuh Perhatian",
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

        <Tabs.Screen
          name="worker-requests/index"
          options={{
            href: null,
            title: "Permintaan Pekerja",
            headerTitle: "Permintaan Pekerja",
          }}
        />

        <Tabs.Screen
          name="worker-requests/[memberId]"
          options={{
            href: null,
            title: "Detail Request",
            headerTitle: "Detail Request",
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
