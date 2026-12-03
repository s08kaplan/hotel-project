import type { CookieOptions, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { AuthUserPayload } from "../types/express.js";

export const ACCESS_COOKIE_NAME = "accessToken";
export const REFRESH_COOKIE_NAME = "refreshToken";

const isProd = process.env.NODE_ENV === "production";

export const getCookieOptions = (maxAgeMs: number): CookieOptions => ({
  httpOnly: true,
  sameSite: isProd ? "none" : "lax",
  secure: isProd,
  path: "/",
  maxAge: maxAgeMs,
});

const parseExpiryMs = (exp: string | undefined, fallbackMs: number): number => {
  if (!exp) return fallbackMs;
  const match = /^(\d+)([smhd])$/.exec(exp.trim());
  if (!match) return fallbackMs;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
};

export const signAuthTokens = (payload: AuthUserPayload) => {
  const accessKey = process.env.ACCESS_KEY ?? "";
  const refreshKey = process.env.REFRESH_KEY ?? "";

  const accessExpiresIn = (process.env.ACCESS_EXP || "15m") as SignOptions["expiresIn"];
  const refreshExpiresIn = (process.env.REFRESH_EXP || "7d") as SignOptions["expiresIn"];

  const accessToken = jwt.sign(payload, accessKey, { expiresIn: accessExpiresIn });
  const refreshToken = jwt.sign(
    { id: payload._id, password: (payload as { password?: string }).password },
    refreshKey,
    { expiresIn: refreshExpiresIn }
  );

  const accessMaxAge = parseExpiryMs(process.env.ACCESS_EXP, 15 * 60 * 1000);
  const refreshMaxAge = parseExpiryMs(process.env.REFRESH_EXP, 7 * 24 * 60 * 60 * 1000);

  return { accessToken, refreshToken, accessMaxAge, refreshMaxAge };
};

export const attachAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
  accessMaxAge: number,
  refreshMaxAge: number
): void => {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(accessMaxAge));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(refreshMaxAge));
};

export const clearAuthCookies = (res: Response): void => {
  const baseOptions: CookieOptions = {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
  };
  res.clearCookie(ACCESS_COOKIE_NAME, baseOptions);
  res.clearCookie(REFRESH_COOKIE_NAME, baseOptions);
};