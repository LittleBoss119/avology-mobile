import { supabase } from "../../lib/supabase";
import type { Profile, SignInPayload, SignUpPayload } from "./auth.types";

export async function signUpWithEmail({
  fullName,
  email,
  password,
}: SignUpPayload) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = fullName.trim();

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      data: {
        full_name: normalizedName,
      },
    },
  });

  if (error) throw error;

  // Fallback aman. Kalau trigger profiles sudah jalan, ini hanya menyelaraskan data.
  // Kalau RLS profiles belum mengizinkan upsert, auth tetap dianggap berhasil.
  if (data.user) {
    try {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: normalizedName,
        email: normalizedEmail,
      });
    } catch {
      // Abaikan fallback profile. Trigger database tetap menjadi sumber utama.
    }
  }

  return data;
}

export async function signInWithEmail({ email, password }: SignInPayload) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;

  return data;
}

export async function signOutCurrentSession() {
  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) throw error;
}

export async function getCurrentProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  return data;
}
