import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { MailCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  requestEmailVerification,
  verifyEmailCode,
} from "../services/auth-service";

const CODE_LENGTH = 6;
const NON_DIGIT = /\D/g;
const SUCCESS_REDIRECT_DELAY_MS = 1000;

type VerificationFeedback = "success" | "error" | null;

type EmailVerificationCardProps = {
  email: string;
  name: string;
  onUseDifferentEmail: () => void;
};

function createEmptyCode(): string[] {
  return Array.from({ length: CODE_LENGTH }, () => "");
}

export function EmailVerificationCard({
  email,
  name,
  onUseDifferentEmail,
}: EmailVerificationCardProps) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(createEmptyCode);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<VerificationFeedback>(null);
  const codeFieldRefs = useRef<Array<HTMLInputElement | null>>([]);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    codeFieldRefs.current[0]?.focus();
  }, []);

  function focusCodeField(index: number) {
    const field = codeFieldRefs.current[index];
    if (!field) {
      return;
    }
    field.focus();
    field.select();
  }

  function handleCodeFieldChange(index: number, rawValue: string) {
    const digit = rawValue.replace(NON_DIGIT, "").at(-1) ?? "";
    const nextDigits = [...digits];
    nextDigits[index] = digit;
    setDigits(nextDigits);
    setStatus("");
    setFeedback(null);
    if (digit && index < CODE_LENGTH - 1) {
      focusCodeField(index + 1);
    }
    if (nextDigits.every(Boolean)) {
      void verifyCode(nextDigits.join(""));
    }
  }

  function handleCodeFieldKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const nextDigits = [...digits];
      if (nextDigits[index]) {
        nextDigits[index] = "";
      } else if (index > 0) {
        nextDigits[index - 1] = "";
        focusCodeField(index - 1);
      } else {
        return;
      }
      setDigits(nextDigits);
      setStatus("");
      setFeedback(null);
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusCodeField(index - 1);
    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      event.preventDefault();
      focusCodeField(index + 1);
    }
  }

  function handleCodeFieldPaste(
    event: ClipboardEvent<HTMLInputElement>,
    index: number,
  ) {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(NON_DIGIT, "");
    if (!pastedDigits) {
      return;
    }

    const startIndex = pastedDigits.length >= CODE_LENGTH ? 0 : index;
    const nextDigits = [...digits];
    const fillCount = Math.min(pastedDigits.length, CODE_LENGTH - startIndex);
    for (let offset = 0; offset < fillCount; offset += 1) {
      nextDigits[startIndex + offset] = pastedDigits[offset];
    }
    setDigits(nextDigits);
    setStatus("");
    setFeedback(null);
    focusCodeField(Math.min(startIndex + fillCount, CODE_LENGTH) - 1);
    if (nextDigits.every(Boolean)) {
      void verifyCode(nextDigits.join(""));
    }
  }

  async function verifyCode(code: string) {
    if (isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setStatus("");
    setFeedback(null);
    try {
      await verifyEmailCode(email, code);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isInvalidCode = /token|otp|code|invalid|expired/i.test(message);
      setFeedback("error");
      setStatus(
        isInvalidCode
          ? "The code is incorrect or expired. Please check it and try again."
          : `Unable to verify the code: ${message}`,
      );
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      return;
    }

    setFeedback("success");
    setStatus("Email verified. Redirecting...");
    window.setTimeout(() => {
      router.replace("/dashboard");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }, SUCCESS_REDIRECT_DELAY_MS);
  }

  async function handleVerifySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstEmptyIndex = digits.findIndex((digit) => !digit);
    if (firstEmptyIndex !== -1) {
      setStatus("Enter the 6-digit code from your email to continue.");
      focusCodeField(firstEmptyIndex);
      return;
    }
    void verifyCode(digits.join(""));
  }

  async function handleResendClick() {
    if (isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;
    setStatus("");
    setFeedback(null);
    setIsSubmitting(true);
    try {
      await requestEmailVerification(name, email);
      setDigits(createEmptyCode());
      setStatus(`A new code has been sent to ${email}.`);
      focusCodeField(0);
    } catch (error) {
      setStatus(
        `Unable to resend verification code: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  const firstName = name.trim().split(/\s+/)[0];

  return (
    <section className="auth-card" aria-labelledby="email-verification-heading">
      {status && (
        <p
          className={`auth-status auth-status-top${feedback ? ` auth-status-${feedback}` : ""}`}
          role={feedback === "error" ? "alert" : "status"}
          aria-live={feedback === "error" ? "assertive" : "polite"}
        >
          {status}
        </p>
      )}
      <header className="auth-header">
        <div className="auth-brand-mark" aria-hidden="true">
          <MailCheck size={20} strokeWidth={1.8} />
        </div>
        <p className="auth-brand-name">Support AI Manager</p>
        <h1 id="email-verification-heading">Verify your email</h1>
        <p className="auth-subtitle">
          {firstName
            ? `Hi ${firstName}. We sent a 6-digit code to `
            : "We sent a 6-digit code to "}
          <span className="auth-email-emphasis">{email}</span>.
        </p>
      </header>

      <form className="auth-form" onSubmit={handleVerifySubmit}>
        <div
          className={`auth-otp${feedback ? ` auth-otp-${feedback}` : ""}`}
          role="group"
          aria-label="Verification code"
        >
          {digits.map((digit, index) => (
            <input
              key={`code-digit-${index}`}
              ref={(element) => {
                codeFieldRefs.current[index] = element;
              }}
              className={
                digit
                  ? "auth-otp-field auth-otp-field-filled"
                  : "auth-otp-field"
              }
              style={{ animationDelay: `${120 + index * 45}ms` }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
              value={digit}
              disabled={isSubmitting}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) =>
                handleCodeFieldChange(index, event.currentTarget.value)
              }
              onKeyDown={(event) => handleCodeFieldKeyDown(index, event)}
              onPaste={(event) => handleCodeFieldPaste(event, index)}
            />
          ))}
        </div>

        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          Verify Email
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <footer className="auth-footer">
        <span>Didn&apos;t receive a code?</span>
        <button
          className="auth-footer-button"
          type="button"
          disabled={isSubmitting}
          onClick={handleResendClick}
        >
          Resend code
        </button>
        <span aria-hidden="true">·</span>
        <button
          className="auth-footer-button"
          type="button"
          disabled={isSubmitting}
          onClick={onUseDifferentEmail}
        >
          Use a different email
        </button>
      </footer>
    </section>
  );
}
