"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mail, Sparkles, UserRound } from "lucide-react";
import {
  requestEmailVerification,
  signInWithGoogle,
} from "../services/auth-service";
import { EmailVerificationCard } from "./email-verification-card";

type BackgroundParticle = {
  id: string;
  left: string;
  size: number;
  delaySeconds: number;
  durationSeconds: number;
};

/** Decorative motes drifting up the backdrop; negative delays stagger them mid-cycle on first paint. */
const backgroundParticles: readonly BackgroundParticle[] = [
  { id: "mote-1", left: "6%", size: 5, delaySeconds: -2, durationSeconds: 26 },
  {
    id: "mote-2",
    left: "15%",
    size: 3,
    delaySeconds: -11,
    durationSeconds: 32,
  },
  { id: "mote-3", left: "24%", size: 6, delaySeconds: -6, durationSeconds: 22 },
  {
    id: "mote-4",
    left: "33%",
    size: 4,
    delaySeconds: -17,
    durationSeconds: 30,
  },
  { id: "mote-5", left: "42%", size: 3, delaySeconds: -9, durationSeconds: 24 },
  {
    id: "mote-6",
    left: "51%",
    size: 5,
    delaySeconds: -21,
    durationSeconds: 34,
  },
  { id: "mote-7", left: "60%", size: 4, delaySeconds: -4, durationSeconds: 28 },
  {
    id: "mote-8",
    left: "69%",
    size: 6,
    delaySeconds: -14,
    durationSeconds: 23,
  },
  { id: "mote-9", left: "78%", size: 3, delaySeconds: -8, durationSeconds: 31 },
  {
    id: "mote-10",
    left: "87%",
    size: 4,
    delaySeconds: -19,
    durationSeconds: 27,
  },
  {
    id: "mote-11",
    left: "94%",
    size: 5,
    delaySeconds: -12,
    durationSeconds: 35,
  },
];

type AuthStep = "credentials" | "verification";

export function SignInPage() {
  const [step, setStep] = useState<AuthStep>("credentials");
  const [submittedName, setSubmittedName] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fullNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (step === "credentials") {
      fullNameInputRef.current?.focus();
    }
  }, [step]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");

    setStatus("");
    setIsSubmitting(true);
    try {
      await requestEmailVerification(name, email);
      setSubmittedName(name);
      setSubmittedEmail(email);
      setStep("verification");
    } catch (error) {
      setStatus(
        `Unable to send verification code: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setStatus("");
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setStatus(
        `Unable to sign in with Google: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleUseDifferentEmail() {
    setStatus("");
    setStep("credentials");
  }

  return (
    <main className="auth-page">
      <div className="auth-backdrop" aria-hidden="true">
        <div className="auth-aurora auth-aurora-one" />
        <div className="auth-aurora auth-aurora-two" />
        <div className="auth-aurora auth-aurora-three" />
        <div className="auth-grid" />
        <div className="auth-particles">
          {backgroundParticles.map((particle) => (
            <span
              key={particle.id}
              className="auth-particle"
              style={{
                left: particle.left,
                width: particle.size,
                height: particle.size,
                animationDelay: `${particle.delaySeconds}s`,
                animationDuration: `${particle.durationSeconds}s`,
              }}
            />
          ))}
        </div>
      </div>

      {step === "verification" ? (
        <EmailVerificationCard
          email={submittedEmail}
          name={submittedName}
          onUseDifferentEmail={handleUseDifferentEmail}
        />
      ) : (
        <section className="auth-card" aria-labelledby="sign-in-heading">
          {status && (
            <p
              className="auth-status auth-status-top"
              role="status"
              aria-live="polite"
            >
              {status}
            </p>
          )}
          <header className="auth-header">
            <div className="auth-brand-mark" aria-hidden="true">
              <Sparkles size={20} strokeWidth={1.8} />
            </div>
            <p className="auth-brand-name">Support AI Manager</p>
            <h1 id="sign-in-heading">Welcome back</h1>
            <p className="auth-subtitle">
              Sign in to continue to your account.
            </p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit}>
            <button
              className="auth-google-button"
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
            >
              <svg
                className="auth-google-icon"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.66 5.94c4.47-4.13 7.11-10.2 7.11-17.59Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.9-5.86l-7.66-5.94c-2.13 1.43-4.86 2.28-8.24 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>
              {isSubmitting
                ? "Connecting to Google..."
                : "Continue with Google"}
            </button>
            <div className="auth-divider" aria-hidden="true">
              <span>or continue with email</span>
            </div>
            <div className="auth-field">
              <label htmlFor="full-name">Full Name</label>
              <div className="auth-input-wrap">
                <UserRound
                  className="auth-input-icon"
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <input
                  ref={fullNameInputRef}
                  id="full-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  defaultValue={submittedName}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="email-address">Email Address</label>
              <div className="auth-input-wrap">
                <Mail
                  className="auth-input-icon"
                  size={18}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  defaultValue={submittedEmail}
                  required
                />
              </div>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              Sign In
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <footer className="auth-footer">
            <span>Don&apos;t have an account?</span>
            <a href="#sign-up">Sign up</a>
          </footer>
        </section>
      )}

      <p className="auth-page-note">A calmer way to support your customers.</p>
    </main>
  );
}
