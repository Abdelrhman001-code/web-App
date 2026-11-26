import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignInPage } from "./sign-in-page";

describe("SignInPage", () => {
  it("shows a clear message when the form is submitted", () => {
    render(<SignInPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Taylor Example" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "taylor@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(
      screen.getByRole("status").textContent,
    ).toBe("Sign-in is not connected yet. Please check back soon.");
  });
});
