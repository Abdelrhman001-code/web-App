import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmailVerificationCard } from "./email-verification-card";

describe("EmailVerificationCard", () => {
  it("greets the user, shows the recipient email, and focuses the first code field", () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor Example"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/Hi Taylor\. We sent a 6-digit code/),
    ).toBeInTheDocument();
    expect(screen.getByText("taylor@example.com")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Verify your email" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Digit 1 of 5")).toHaveFocus();
  });

  it("advances through the fields while typing and verifies a complete code", () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    const codeFields = [1, 2, 3, 4, 5 , 6].map((digit) =>
      screen.getByLabelText(`Digit ${digit} of 6`),
    );
    codeFields.forEach((field) => {
      fireEvent.change(field, { target: { value: "4" } });
    });

    expect(codeFields[5]).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Verify Email" }));

    expect(screen.getByRole("status").textContent).toBe(
      "Email verification is not connected yet. Please check back soon.",
    );
  });

  it("asks for the missing digits when the code is incomplete", () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Digit 1 of 5"), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify Email" }));

    expect(screen.getByRole("status").textContent).toBe(
      "Enter the 5-digit code from your email to continue.",
    );
    expect(screen.getByLabelText("Digit 2 of 5")).toHaveFocus();
  });

  it("fills every field from a pasted code and clears them on resend", () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    const codeFields = [1, 2, 3, 4, 5 , 6].map((digit) =>
      screen.getByLabelText(`Digit ${digit} of 6`),
    );
    fireEvent.paste(screen.getByLabelText("Digit 3 of 6"), {
      clipboardData: { getData: () => "92831" },
    });

    expect(codeFields[0]).toHaveValue("9");
    expect(codeFields[1]).toHaveValue("2");
    expect(codeFields[2]).toHaveValue("8");
    expect(codeFields[3]).toHaveValue("3");
    expect(codeFields[4]).toHaveValue("1");
    expect(codeFields[5]).toHaveValue("4");

    fireEvent.click(screen.getByRole("button", { name: "Resend code" }));

    codeFields.forEach((field) => {
      expect(field).toHaveValue("");
    });
    expect(screen.getByRole("status").textContent).toBe(
      "A new code has been sent to taylor@example.com.",
    );
  });

  it("signals the parent when the user wants a different email", () => {
    const onUseDifferentEmail = vi.fn();
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={onUseDifferentEmail}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Use a different email" }),
    );

    expect(onUseDifferentEmail).toHaveBeenCalledTimes(1);
  });
});
