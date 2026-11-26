import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestEmailVerification, verifyEmailCode } from "./auth-service";

const { signInWithOtp, verifyOtp } = vi.hoisted(() => ({
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  getSupabaseBrowserClient: () => ({
    auth: { signInWithOtp, verifyOtp },
  }),
}));

describe("auth-service", () => {
  beforeEach(() => {
    signInWithOtp.mockReset().mockResolvedValue({ error: null });
    verifyOtp.mockReset().mockResolvedValue({ error: null });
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
