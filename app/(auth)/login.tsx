import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";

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

export default function LoginScreen() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin() {
    try {
      setErrorMessage("");

      if (!email.trim() || !password.trim()) {
        setErrorMessage("Email dan password wajib diisi.");
        return;
      }

      setLoading(true);

      await signIn({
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
      heroDescription="Pantau pohon, jadwal perawatan, dan laporan kebun alpukat dalam satu aplikasi."
      formTitle="Masuk ke akun"
      formDescription="Kelola aktivitas kebun dengan data yang rapi dan mudah dicek."
    >
      <>
        <AuthError message={errorMessage} />

        <View style={authStyles.fieldStack}>
          <TextInputs
            email={email}
            password={password}
            onChangeEmail={setEmail}
            onChangePassword={setPassword}
          />
        </View>

        <Pressable
          onPress={() => setErrorMessage("Fitur lupa password belum tersedia pada MVP.")}
          style={authStyles.forgotPasswordWrapper}
        >
          <Text style={authStyles.forgotPasswordText}>Lupa password?</Text>
        </Pressable>

        <View style={authStyles.actionStack}>
          <AuthButton title="Masuk" loading={loading} onPress={handleLogin} />

          <AuthFooterLink
          text="Belum punya akun?"
            actionText="Daftar"
            onPress={() => router.push("/(auth)/register")}
          />
        </View>
      </>
    </AuthScreenScaffold>
  );
}

function TextInputs({
  email,
  password,
  onChangeEmail,
  onChangePassword,
}: {
  email: string;
  password: string;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
}) {
  return (
    <>
      <AuthTextInput
        label="Email"
        placeholder="contoh@email.com"
        value={email}
        onChangeText={onChangeEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
      />

      <AuthTextInput
        label="Password"
        placeholder="Masukkan password"
        value={password}
        onChangeText={onChangePassword}
        secureTextEntry
        secureToggle
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="password"
      />
    </>
  );
}
