import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  requestEmailVerification,
  signInWithGoogle,
} from "../services/auth-service";
import { SignInPage } from "./sign-in-page";

const { routerReplace } = vi.hoisted(() => ({
  routerReplace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: routerReplace }),
}));

vi.mock("../services/auth-service", () => ({
  requestEmailVerification: vi.fn(),
  signInWithGoogle: vi.fn(),
  verifyEmailCode: vi.fn(),
}));

describe("SignInPage", () => {
  beforeEach(() => {
    vi.mocked(requestEmailVerification).mockResolvedValue(undefined);
    vi.mocked(signInWithGoogle).mockResolvedValue(undefined);
  });

  it("starts Google sign-in from its dedicated button", async () => {
    render(<SignInPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    await waitFor(() => {
      expect(signInWithGoogle).toHaveBeenCalledOnce();
    });
  });

  it("shows Google sign-in errors without leaving the sign-in page", async () => {
    vi.mocked(signInWithGoogle).mockRejectedValue(
      new Error("Provider is not configured"),
    );
    render(<SignInPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Continue with Google" }),
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Unable to sign in with Google: Provider is not configured",
    );
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
  });

  it("requests a code and shows the email verification card after submitting", async () => {
    render(<SignInPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Taylor Example" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "taylor@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(requestEmailVerification).toHaveBeenCalledWith(
        "Taylor Example",
        "taylor@example.com",
      );
      expect(
        screen.getByRole("heading", { name: "Verify your email" }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("taylor@example.com")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Verify Email" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Full Name")).not.toBeInTheDocument();
  });

  it("returns to the sign-in form with the previously entered values", async () => {
    render(<SignInPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Taylor Example" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "taylor@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    await screen.findByRole("heading", { name: "Verify your email" });
    fireEvent.click(
      screen.getByRole("button", { name: "Use a different email" }),
    );

    expect(screen.getByLabelText("Full Name")).toHaveValue("Taylor Example");
    expect(screen.getByLabelText("Email Address")).toHaveValue(
      "taylor@example.com",
    );
    expect(
      screen.queryByRole("heading", { name: "Verify your email" }),
    ).not.toBeInTheDocument();
  });

  it("displays Supabase errors and stays on the sign-in form when sending fails", async () => {
    vi.mocked(requestEmailVerification).mockRejectedValue(
      new Error("Email rate limit exceeded"),
    );
    render(<SignInPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Taylor Example" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "taylor@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Unable to send verification code: Email rate limit exceeded",
    );
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
  });

  it("keeps the animated backdrop out of the accessibility tree", () => {
    const { container } = render(<SignInPage />);
    const backdrop = container.querySelector(".auth-backdrop");

    expect(backdrop).not.toBeNull();
    expect(backdrop).toHaveAttribute("aria-hidden", "true");
    expect(backdrop?.querySelectorAll("[role], a, button, input")).toHaveLength(
      0,
    );
  });
});
