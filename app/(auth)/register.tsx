import { useState } from "react";
import { router } from "expo-router";
import { View } from "react-native";

import {
  AuthButton,
  AuthError,
  AuthFooterLink,
  AuthScreenScaffold,
  AuthTextInput,
  authStyles,
} from "../../src/features/auth/components/AuthScreenUI";
import { useAuth } from "../../src/features/auth/useAuth";
import { getReadableErrorMessage } from "../../src/lib/errors";

export default function RegisterScreen() {
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleRegister() {
    try {
      setErrorMessage("");

      if (
        !fullName.trim() ||
        !email.trim() ||
        !password.trim() ||
        !confirmPassword.trim()
      ) {
        setErrorMessage("Nama, email, password, dan konfirmasi wajib diisi.");
        return;
      }

      if (password.length < 6) {
        setErrorMessage("Password minimal 6 karakter.");
        return;
      }

      if (password !== confirmPassword) {
        setErrorMessage("Konfirmasi password tidak cocok.");
        return;
      }

      setLoading(true);

      await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      router.replace("/");
    } catch (error) {
      setErrorMessage(getReadableErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreenScaffold
      compactHero
      heroDescription="Buat akun untuk mulai mengelola kebun alpukat secara terstruktur."
      formTitle="Buat akun baru"
      formDescription="Isi data dasar akun untuk masuk ke Avology."
    >
      <>
        <AuthError message={errorMessage} />

        <View style={authStyles.fieldStack}>
          <AuthTextInput
            label="Nama"
          placeholder="Nama lengkap"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          autoCorrect={false}
          textContentType="name"
        />

        <AuthTextInput
          label="Email"
          placeholder="contoh@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
        />

        <AuthTextInput
          label="Password"
          placeholder="Minimal 6 karakter"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          secureToggle
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
        />

        <AuthTextInput
          label="Konfirmasi Password"
          placeholder="Ulangi password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          secureToggle
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
        />

        </View>

        <View style={authStyles.actionStack}>
          <AuthButton title="Daftar" loading={loading} onPress={handleRegister} />

          <AuthFooterLink
          text="Sudah punya akun?"
            actionText="Masuk"
            onPress={() => router.replace("/(auth)/login")}
          />
        </View>
      </>
    </AuthScreenScaffold>
  );
}
