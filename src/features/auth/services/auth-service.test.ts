import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  requestEmailVerification,
  signInWithGoogle,
  verifyEmailCode,
} from "./auth-service";

const { signInWithOAuth, signInWithOtp, verifyOtp } = vi.hoisted(() => ({
  signInWithOAuth: vi.fn(),
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  getSupabaseBrowserClient: () => ({
    auth: { signInWithOAuth, signInWithOtp, verifyOtp },
  }),
}));

describe("auth-service", () => {
  beforeEach(() => {
    signInWithOAuth.mockReset().mockResolvedValue({ error: null });
    signInWithOtp.mockReset().mockResolvedValue({ error: null });
    verifyOtp.mockReset().mockResolvedValue({ error: null });
  });

  it("starts Google OAuth and returns to the current app origin", async () => {
    await signInWithGoogle();

    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: new URL(
          "/auth/callback",
          window.location.origin,
        ).toString(),
      },
    });
  });

  it("surfaces Google OAuth errors to the caller", async () => {
    signInWithOAuth.mockResolvedValue({
      error: new Error("Google sign-in is unavailable"),
    });

    await expect(signInWithGoogle()).rejects.toThrow(
      "Google sign-in is unavailable",
    );
  });

  it("requests an email OTP with the user's name in auth metadata", async () => {
    await requestEmailVerification("Taylor Example", "taylor@example.com");

    expect(signInWithOtp).toHaveBeenCalledWith({
      email: "taylor@example.com",
      options: {
        data: { name: "Taylor Example" },
      },
    });
  });

  it("verifies the supplied email OTP", async () => {
    await verifyEmailCode("taylor@example.com", "123456");

    expect(verifyOtp).toHaveBeenCalledWith({
      email: "taylor@example.com",
      token: "123456",
      type: "email",
    });
  });

  it("surfaces Supabase errors to the caller", async () => {
    signInWithOtp.mockResolvedValue({
      error: new Error("Email rate limit exceeded"),
    });

    await expect(
      requestEmailVerification("Taylor Example", "taylor@example.com"),
    ).rejects.toThrow("Email rate limit exceeded");
  });
});
