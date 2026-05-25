import { ReactNode, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

const COLORS = {
  deepGreen: "#0F4A2C",
  surface: "#F7F9F4",
  white: "#FFFFFF",
  text: "#17241A",
  muted: "#6B756D",
  border: "#DCE5D8",
  iconSurface: "#F3F8E8",
  accent: "#DDEEC6",
  danger: "#B91C1C",
  dangerSurface: "#FEE2E2",
};

const AVOLGY_ICON = require("../../../../assets/images/avology-icon.png");

type AuthScreenScaffoldProps = {
  compactHero?: boolean;
  heroDescription: string;
  formTitle: string;
  formDescription: string;
  children: ReactNode;
};

type AuthTextInputProps = TextInputProps & {
  label: string;
  secureToggle?: boolean;
};

type AuthButtonProps = {
  title: string;
  loading?: boolean;
  onPress: () => void;
};

type AuthFooterLinkProps = {
  text: string;
  actionText: string;
  onPress: () => void;
};

type AuthErrorProps = {
  message?: string;
};

function BrandIcon({ compact = false, source = AVOLGY_ICON }: { compact?: boolean; source?: ImageSourcePropType }) {
  return (
    <View style={styles.brandWrapper}>
      <View style={[styles.iconBox, compact ? styles.iconBoxCompact : null]}>
        <Image source={source} style={[styles.brandIcon, compact ? styles.brandIconCompact : null]} />
      </View>
      <Text style={styles.brandName}>Avology</Text>
      <Text style={styles.brandTagline}>Smart Farm Care</Text>
    </View>
  );
}

export function AuthScreenScaffold({
  compactHero = false,
  heroDescription,
  formTitle,
  formDescription,
  children,
}: AuthScreenScaffoldProps) {
  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.hero, compactHero ? styles.heroCompact : null]}>
          <BrandIcon compact={compactHero} />
          <Text style={styles.heroDescription}>{heroDescription}</Text>
        </View>

        <View style={styles.formPanel}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>{formTitle}</Text>
            <Text style={styles.formDescription}>{formDescription}</Text>
          </View>

          <View style={styles.formBody}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function AuthTextInput({ label, secureToggle = false, secureTextEntry, ...props }: AuthTextInputProps) {
  const [visible, setVisible] = useState(false);
  const shouldHideText = Boolean(secureTextEntry || secureToggle) && !visible;

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          {...props}
          secureTextEntry={shouldHideText}
          placeholderTextColor="#A2ABA4"
          style={styles.input}
        />
        {secureToggle ? (
          <Pressable
            onPress={() => setVisible((current) => !current)}
            hitSlop={10}
            style={styles.visibilityButton}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Sembunyikan password" : "Tampilkan password"}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={COLORS.muted}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function AuthButton({ title, loading = false, onPress }: AuthButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        pressed && !loading ? styles.buttonPressed : null,
        loading ? styles.buttonDisabled : null,
      ]}
    >
      {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>{title}</Text>}
    </Pressable>
  );
}

export function AuthFooterLink({ text, actionText, onPress }: AuthFooterLinkProps) {
  return (
    <Pressable onPress={onPress} style={styles.footerLinkWrapper}>
      <Text style={styles.footerText}>
        {text} <Text style={styles.footerAction}>{actionText}</Text>
      </Text>
    </Pressable>
  );
}

export function AuthError({ message }: AuthErrorProps) {
  if (!message) return null;

  return <Text style={styles.error}>{message}</Text>;
}

export const authStyles = StyleSheet.create({
  fieldStack: {
    gap: 16,
  },
  actionStack: {
    gap: 18,
  },
  forgotPasswordWrapper: {
    alignItems: "flex-end",
    marginTop: -2,
  },
  forgotPasswordText: {
    color: COLORS.deepGreen,
    fontSize: 12,
    fontWeight: "900",
  },
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.deepGreen,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: COLORS.deepGreen,
  },
  hero: {
    minHeight: 324,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 54 : 62,
    paddingBottom: 76,
    backgroundColor: COLORS.deepGreen,
  },
  heroCompact: {
    minHeight: 274,
    paddingTop: Platform.OS === "android" ? 46 : 56,
    paddingBottom: 72,
  },
  brandWrapper: {
    alignItems: "center",
  },
  iconBox: {
    width: 66,
    height: 66,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.iconSurface,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 5,
  },
  iconBoxCompact: {
    width: 58,
    height: 58,
    borderRadius: 21,
  },
  brandIcon: {
    width: 42,
    height: 42,
    resizeMode: "contain",
  },
  brandIconCompact: {
    width: 36,
    height: 36,
  },
  brandName: {
    marginTop: 16,
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  brandTagline: {
    marginTop: 4,
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2.4,
    textTransform: "uppercase",
  },
  heroDescription: {
    maxWidth: 292,
    marginTop: 20,
    color: "rgba(255,255,255,0.78)",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 21,
    textAlign: "center",
  },
  formPanel: {
    flexGrow: 1,
    marginTop: -44,
    paddingHorizontal: 24,
    paddingTop: 38,
    paddingBottom: 36,
    borderTopLeftRadius: 46,
    borderTopRightRadius: 46,
    backgroundColor: COLORS.surface,
  },
  formHeader: {
    alignSelf: "center",
    maxWidth: 306,
    alignItems: "center",
    marginBottom: 28,
  },
  formTitle: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.45,
    textAlign: "center",
  },
  formDescription: {
    marginTop: 8,
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 21,
    textAlign: "center",
  },
  formBody: {
    gap: 22,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: "#26342A",
    fontSize: 12,
    fontWeight: "900",
  },
  inputWrapper: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    shadowColor: "#0F4A2C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingVertical: 0,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  visibilityButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -6,
    borderRadius: 18,
  },
  button: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: COLORS.deepGreen,
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 4,
  },
  buttonPressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.94,
  },
  buttonDisabled: {
    opacity: 0.72,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "900",
  },
  footerLinkWrapper: {
    alignItems: "center",
    paddingVertical: 2,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  footerAction: {
    color: COLORS.deepGreen,
    fontWeight: "900",
  },
  error: {
    color: COLORS.danger,
    backgroundColor: COLORS.dangerSurface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },
});
