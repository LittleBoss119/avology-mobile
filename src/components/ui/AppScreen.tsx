import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "./AppHeader";

type BottomInset = "none" | "tab" | number;

type AppScreenProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  onBack?: () => void;
  rightSlot?: ReactNode;
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  withHorizontalPadding?: boolean;
  bottomInset?: BottomInset;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

function resolveBottomInset(bottomInset: BottomInset) {
  if (typeof bottomInset === "number") return bottomInset;
  if (bottomInset === "tab") return 104;
  return 24;
}

export function AppScreen({
  children,
  title,
  subtitle,
  eyebrow,
  onBack,
  rightSlot,
  scroll = true,
  keyboardAvoiding = true,
  withHorizontalPadding = true,
  bottomInset = "tab",
  style,
  contentStyle,
}: AppScreenProps) {
  const paddingBottom = resolveBottomInset(bottomInset);
  const content = (
    <>
      {title ? (
        <AppHeader
          title={title}
          subtitle={subtitle}
          eyebrow={eyebrow}
          onBack={onBack}
          rightSlot={rightSlot}
        />
      ) : null}
      {children}
    </>
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safeArea, style]}>
      <KeyboardAvoidingView
        enabled={keyboardAvoiding}
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {scroll ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.content,
              withHorizontalPadding && styles.horizontalPadding,
              { paddingBottom },
              contentStyle,
            ]}
          >
            {content}
          </ScrollView>
        ) : (
          <View
            style={[
              styles.nonScrollContent,
              withHorizontalPadding && styles.horizontalPadding,
              { paddingBottom },
              contentStyle,
            ]}
          >
            {content}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: 16,
    paddingTop: 18,
  },
  nonScrollContent: {
    flex: 1,
    gap: 16,
    paddingTop: 18,
  },
  horizontalPadding: {
    paddingHorizontal: 20,
  },
});
