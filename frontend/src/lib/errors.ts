import { ApiError } from "./api";

export function toUserErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (err instanceof ApiError) {
    const msg = err.message;
    if (msg.includes("duplicate") && msg.includes("username")) {
      return "That username is already taken.";
    }
    if (msg.includes("duplicate") && msg.includes("email")) {
      return "That email address is already registered.";
    }
    if (msg.includes("check your username,email and password")) {
      return "Invalid credentials. Please verify your username, email, and password.";
    }
    if (msg.includes("not empty at the period of time")) {
      return "The room is already booked for the selected dates.";
    }
    return msg || fallback;
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return fallback;
}