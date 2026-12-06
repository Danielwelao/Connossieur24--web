"use client";

import { FormEvent, useState } from "react";
import styles from "./Footer.module.css";

type SubmitStatus = "idle" | "loading" | "success" | "error";

export default function FooterSubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setStatus("error");
      setMessage("Enter a valid email address, for example name@example.com.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "footer" }),
      });

      const data: { success?: string; error?: string } = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to subscribe. Please try again.");
      }

      setStatus("success");
      setMessage(data.success || "Subscribed successfully.");
      setEmail("");
    } catch (error: unknown) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again later."
      );
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label className={styles.srOnly} htmlFor="footer-email">
        Email address
      </label>
      <input
        id="footer-email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="Enter your email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          if (status !== "idle") {
            setStatus("idle");
            setMessage("");
          }
        }}
        required
        disabled={status === "loading"}
        className={styles.input}
      />

      <button
        type="submit"
        disabled={status === "loading"}
        className={styles.submitBtn}
      >
        {status === "loading" && (
          <svg
            className={styles.spinner}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" opacity="0.25" />
            <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
          </svg>
        )}
        <span>{status === "loading" ? "Subscribing..." : "Subscribe"}</span>
      </button>

      <p
        className={`${styles.feedback} ${
          status === "success"
            ? styles.feedbackOk
            : status === "error"
              ? styles.feedbackErr
              : ""
        }`}
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
    </form>
  );
}