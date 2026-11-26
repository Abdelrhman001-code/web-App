import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  requestEmailVerification,
  verifyEmailCode,
} from "../services/auth-service";
import { EmailVerificationCard } from "./email-verification-card";

const { routerReplace } = vi.hoisted(() => ({
  routerReplace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: routerReplace }),
}));

vi.mock("../services/auth-service", () => ({
  requestEmailVerification: vi.fn(),
  verifyEmailCode: vi.fn(),
}));

describe("EmailVerificationCard", () => {
  beforeEach(() => {
    routerReplace.mockReset();
    vi.mocked(requestEmailVerification).mockResolvedValue(undefined);
    vi.mocked(verifyEmailCode).mockResolvedValue(undefined);
  });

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
    expect(screen.getByLabelText("Digit 1 of 6")).toHaveFocus();
  });

  it("automatically verifies a complete code and redirects after the success animation", async () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    const codeFields = [1, 2, 3, 4, 5, 6].map((digit) =>
      screen.getByLabelText(`Digit ${digit} of 6`),
    );
    codeFields.forEach((field) => {
      fireEvent.change(field, { target: { value: "4" } });
    });

    expect(codeFields[5]).toHaveFocus();
    expect(codeFields[0]).toHaveClass("auth-otp-field-filled");

    await waitFor(() => {
      expect(verifyEmailCode).toHaveBeenCalledWith(
        "taylor@example.com",
        "444444",
      );
      expect(
        screen.getByRole("group", { name: "Verification code" }),
      ).toHaveClass("auth-otp-success");
      expect(screen.getByRole("status")).toHaveTextContent(
        "Email verified. Redirecting...",
      );
    });
    expect(routerReplace).not.toHaveBeenCalled();

    await waitFor(
      () => {
        expect(routerReplace).toHaveBeenCalledWith("/dashboard");
      },
      { timeout: 2000 },
    );
  });

  it("displays the Supabase verification failure at the top of the card", async () => {
    vi.mocked(verifyEmailCode).mockRejectedValue(
      new Error("Token has expired or is invalid"),
    );
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    for (let digit = 1; digit <= 6; digit += 1) {
      fireEvent.change(screen.getByLabelText(`Digit ${digit} of 6`), {
        target: { value: "4" },
      });
    }

    const status = await screen.findByRole("alert");
    expect(status).toHaveTextContent(
      "The code is incorrect or expired. Please check it and try again.",
    );
    expect(
      screen.getByRole("group", { name: "Verification code" }),
    ).toHaveClass("auth-otp-error");
    expect(
      status.compareDocumentPosition(
        screen.getByRole("heading", { name: "Verify your email" }),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(routerReplace).not.toHaveBeenCalled();
  });

  it("asks for the missing digits when the code is incomplete", () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Digit 1 of 6"), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Verify Email" }));

    expect(screen.getByRole("status").textContent).toBe(
      "Enter the 6-digit code from your email to continue.",
    );
    expect(screen.getByLabelText("Digit 2 of 6")).toHaveFocus();
  });

  it("fills fields from a partial paste and clears them after a successful resend", async () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    const codeFields = [1, 2, 3, 4, 5, 6].map((digit) =>
      screen.getByLabelText(`Digit ${digit} of 6`),
    );
    fireEvent.paste(screen.getByLabelText("Digit 3 of 6"), {
      clipboardData: { getData: () => "928" },
    });

    expect(codeFields[0]).toHaveValue("");
    expect(codeFields[1]).toHaveValue("");
    expect(codeFields[2]).toHaveValue("9");
    expect(codeFields[3]).toHaveValue("2");
    expect(codeFields[4]).toHaveValue("8");
    expect(codeFields[5]).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "Resend code" }));

    await waitFor(() => {
      expect(requestEmailVerification).toHaveBeenCalledWith(
        "Taylor",
        "taylor@example.com",
      );
      expect(screen.getByRole("status")).toHaveTextContent(
        "A new code has been sent to taylor@example.com.",
      );
    });
    codeFields.forEach((field) => {
      expect(field).toHaveValue("");
    });
  });

  it("automatically verifies a complete code pasted into the first field", async () => {
    render(
      <EmailVerificationCard
        email="taylor@example.com"
        name="Taylor"
        onUseDifferentEmail={vi.fn()}
      />,
    );

    fireEvent.paste(screen.getByLabelText("Digit 4 of 6"), {
      clipboardData: { getData: () => "928314" },
    });

    await waitFor(() => {
      expect(verifyEmailCode).toHaveBeenCalledWith(
        "taylor@example.com",
        "928314",
      );
      expect(
        screen.getByRole("group", { name: "Verification code" }),
      ).toHaveClass("auth-otp-success");
    });

    await waitFor(
      () => {
        expect(routerReplace).toHaveBeenCalledWith("/dashboard");
      },
      { timeout: 2000 },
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
