import { useEffect, useState, type ComponentType } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  UserCheck,
  Camera,
  Leaf,
  LogOut,
  Mail,
  PencilLine,
  Phone,
  Sprout,
  User,
} from "lucide-react-native";

import { LoadingState } from "../../components/ui/LoadingState";
import { getReadableErrorMessage } from "../../lib/errors";
import { getUserLatestMembership } from "../farms/farmMembership.api";
import type { ActiveMembership } from "../../types/database";
import { useAuth } from "./useAuth";

export function AccountScreen() {
  const { user, profile, signOut } = useAuth();

  const [membership, setMembership] = useState<ActiveMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadMembership() {
      try {
        setErrorMessage("");

        if (!user) {
          router.replace("/(auth)/login");
          return;
        }

        const data = await getUserLatestMembership(user.id);
        setMembership(data);
      } catch (error) {
        setErrorMessage(getReadableErrorMessage(error));
      } finally {
        setLoading(false);
      }
    }

    loadMembership();
  }, [user]);

  async function handleLogout() {
    Alert.alert("Logout", "Keluar dari akun Avology?", [
      {
        text: "Batal",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            setLogoutLoading(true);
            await signOut();
            router.replace("/(auth)/login");
          } catch (error) {
            setErrorMessage(getReadableErrorMessage(error));
          } finally {
            setLogoutLoading(false);
          }
        },
      },
    ]);
  }

  function handleEditProfile() {
    Alert.alert(
      "Edit profil",
      "Fitur edit profil belum tersedia di P0. Tombol ini disiapkan untuk pembaruan data pengguna berikutnya."
    );
  }

  function handleChangePhoto() {
    Alert.alert(
      "Foto profil",
      "Upload foto profil belum tersedia di P0. Slot foto sudah disiapkan untuk integrasi kamera/galeri."
    );
  }

  if (loading) {
    return <LoadingState message="Memuat akun..." />;
  }

  const metadata = (user?.user_metadata || {}) as Record<string, unknown>;
  const displayName =
    profile?.full_name || getString(metadata.full_name) || getString(metadata.name) || "Pengguna";
  const displayEmail = profile?.email || user?.email || "-";
  const displayPhone =
    getString(metadata.phone) ||
    getString(metadata.phone_number) ||
    getString(metadata.nomor_hp) ||
    user?.phone ||
    "-";
  const avatarUrl = getString(metadata.avatar_url) || getString(metadata.picture) || null;
  const roleText = membership?.role ? formatRole(membership.role) : "Belum ada";
  const farmName = membership?.farm?.name || "Belum terhubung";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greenArea}>
          <View style={styles.profileHeader}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.profileLabel}>Profil Pengguna</Text>
              <Text style={styles.profileTitle}>Profil</Text>
            </View>
          </View>

          <View style={styles.profileCard}>
            <Pressable
              style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
              onPress={handleChangePhoto}
            >
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{getInitials(displayName)}</Text>
              )}
              <View style={styles.cameraBadge}>
                <Camera size={12} color="#065F46" strokeWidth={2.6} />
              </View>
            </Pressable>

            <View style={styles.profileInfo}>
              <Text style={styles.profileName} numberOfLines={1}>
                {displayName}
              </Text>
              <View style={styles.profileMetaRow}>
                <Mail size={15} color="#BBF7D0" strokeWidth={2.4} />
                <Text style={styles.profileMetaText} numberOfLines={1}>
                  {displayEmail}
                </Text>
              </View>
              <View style={styles.profileMetaRow}>
                <Phone size={15} color="#BBF7D0" strokeWidth={2.4} />
                <Text style={styles.profileMetaText} numberOfLines={1}>
                  {displayPhone}
                </Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
              onPress={handleEditProfile}
            >
              <PencilLine size={17} color="#ECFDF5" strokeWidth={2.5} />
            </Pressable>
          </View>
        </View>

        <View style={styles.mainContent}>
          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <User size={19} color="#047857" strokeWidth={2.4} />
              </View>
              <View style={styles.sectionTextWrap}>
                <Text style={styles.sectionTitle}>Data Pengguna</Text>
                <Text style={styles.sectionSubtitle}>Data dasar yang digunakan di aplikasi.</Text>
              </View>
            </View>

            <InfoRow icon={User} label="Nama" value={displayName} />
            <InfoRow icon={Mail} label="Email" value={displayEmail} />
            <InfoRow icon={Phone} label="Nomor HP" value={displayPhone} noDivider />
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Sprout size={19} color="#047857" strokeWidth={2.4} />
              </View>
              <View style={styles.sectionTextWrap}>
                <Text style={styles.sectionTitle}>Relasi Kebun</Text>
                <Text style={styles.sectionSubtitle}>Kebun yang terhubung dengan pengguna.</Text>
              </View>
            </View>

            <View style={styles.relationBox}>
              <InfoRow icon={UserCheck} label="Role" value={roleText} />
              <InfoRow icon={Leaf} label="Kebun" value={farmName} noDivider />
            </View>
          </View>

          <Pressable
            disabled={logoutLoading}
            style={({ pressed }) => [
              styles.logoutButton,
              logoutLoading && styles.disabled,
              pressed && !logoutLoading && styles.pressed,
            ]}
            onPress={handleLogout}
          >
            <LogOut size={19} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.logoutText}>{logoutLoading ? "Keluar..." : "Logout"}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : "";
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return "U";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatRole(role: string) {
  if (role === "owner") return "Pemilik";
  if (role === "worker") return "Pekerja";
  return role;
}

type IconComponent = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

type InfoRowProps = {
  icon: IconComponent;
  label: string;
  value: string;
  noDivider?: boolean;
};

function InfoRow({ icon: Icon, label, value, noDivider = false }: InfoRowProps) {
  return (
    <View style={[styles.infoRow, noDivider && styles.infoRowNoDivider]}>
      <View style={styles.infoIconWrap}>
        <Icon size={18} color="#047857" strokeWidth={2.3} />
      </View>
      <View style={styles.infoTextWrap}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  content: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  greenArea: {
    backgroundColor: "#052E16",
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    shadowColor: "#000000",
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  profileHeader: {
    marginBottom: 18,
  },
  headerTextWrap: {
    flex: 1,
  },
  profileLabel: {
    color: "#6EE7B7",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.9,
    textTransform: "uppercase",
  },
  profileTitle: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  profileCard: {
    minHeight: 108,
    borderRadius: 32,
    backgroundColor: "#064E3B",
    borderWidth: 1,
    borderColor: "#065F46",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarButton: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 22,
  },
  avatarText: {
    color: "#065F46",
    fontSize: 20,
    fontWeight: "900",
  },
  cameraBadge: {
    position: "absolute",
    right: -3,
    bottom: -3,
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#064E3B",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
  },
  profileMetaRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  profileMetaText: {
    flex: 1,
    color: "#BBF7D0",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: "#047857",
    alignItems: "center",
    justifyContent: "center",
  },
  mainContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
    gap: 16,
  },
  card: {
    padding: 16,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7E5E4",
    shadowColor: "#000000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionHeader: {
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sectionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTextWrap: {
    flex: 1,
  },
  sectionTitle: {
    color: "#0F172A",
    fontSize: 17,
    fontWeight: "900",
  },
  sectionSubtitle: {
    marginTop: 2,
    color: "#78716C",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
  },
  infoRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  infoRowNoDivider: {
    borderBottomWidth: 0,
  },
  infoIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  infoTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
  },
  infoValue: {
    marginTop: 2,
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "800",
  },
  relationBox: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 12,
  },
  logoutButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#BE123C",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#BE123C",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
  error: {
    color: "#B91C1C",
    backgroundColor: "#FEE2E2",
    padding: 12,
    borderRadius: 14,
    fontSize: 14,
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
