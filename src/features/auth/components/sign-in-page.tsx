"use client";

import { useState, type FormEvent } from "react";
import { Mail, Sparkles, UserRound } from "lucide-react";

export function SignInPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Sign-in is not connected yet. Please check back soon.");
  }

  return (
    <main className="auth-page">
      <div className="auth-ambient auth-ambient-one" aria-hidden="true" />
      <div className="auth-ambient auth-ambient-two" aria-hidden="true" />

      <section className="auth-card" aria-labelledby="sign-in-heading">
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
                id="full-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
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
                required
              />
            </div>
          </div>

          <button className="auth-submit" type="submit">
            Sign In
            <span aria-hidden="true">→</span>
          </button>
          <p className="auth-status" role="status" aria-live="polite">
            {message}
          </p>
        </form>

        <footer className="auth-footer">
          <span>Don&apos;t have an account?</span>
          <a href="#sign-up">Sign up</a>
        </footer>
      </section>

      <p className="auth-page-note">A calmer way to support your customers.</p>
    </main>
  );
}
