import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export async function signInWithGoogle() {
  const { error } = await getSupabaseBrowserClient().auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: new URL("/auth/callback", window.location.origin).toString(),
    },
  });

  if (error) {
    throw error;
  }
}

export async function requestEmailVerification(name: string, email: string) {
  const { error } = await getSupabaseBrowserClient().auth.signInWithOtp({
    email,
    options: {
      data: { name },
    },
  });

  if (error) {
    throw error;
  }
}

export async function verifyEmailCode(email: string, code: string) {
  const { error } = await getSupabaseBrowserClient().auth.verifyOtp({
    email,
    token: code,
    type: "email",
  });

  if (error) {
    throw error;
  }
}
