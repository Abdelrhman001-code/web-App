import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignInPage } from "./sign-in-page";

describe("SignInPage", () => {
  it("shows the email verification card on the same page after submitting", () => {
    render(<SignInPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Taylor Example" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "taylor@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(screen.getByText("taylor@example.com")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Verify your email" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Verify Email" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Full Name")).not.toBeInTheDocument();
  });

  it("returns to the sign-in form with the previously entered values", () => {
    render(<SignInPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Taylor Example" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "taylor@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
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
