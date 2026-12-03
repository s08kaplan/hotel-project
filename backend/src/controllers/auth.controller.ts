import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { passwordEncrypt } from "../helpers/validationHelpers.js";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  attachAuthCookies,
  clearAuthCookies,
  getCookieOptions,
  signAuthTokens,
} from "../helpers/jwtCookies.js";
import type { AuthUserPayload } from "../types/express.js";

export const authController = {
  login: async (req: Request, res: Response): Promise<void> => {
    const { username, email, password } = req.body as {
      username?: string;
      email?: string;
      password?: string;
    };

    if (!password || (!username && !email)) {
      res.errorStatusCode = 400;
      throw new Error("Username or email and password must be entered");
    }

    const identifierFilter =
      username && email
        ? { $and: [{ username }, { email }] }
        : username
          ? { username }
          : { email };

    const user = await User.findOne(identifierFilter);

    if (!user || user.isDeleted) {
      res.errorStatusCode = 401;
      throw new Error("Credentials are wrong, please check your login details");
    }

    const encryptedInput = passwordEncrypt(password);
    if (user.password !== encryptedInput || !user.isActive) {
      res.errorStatusCode = 401;
      throw new Error("Credentials are wrong, please check your login details");
    }

    const payload: AuthUserPayload = {
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
      isActive: user.isActive,
      isAdmin: user.isAdmin,
      isStaff: user.isStaff,
    };

    const { accessToken, refreshToken, accessMaxAge, refreshMaxAge } =
      signAuthTokens(payload);

    attachAuthCookies(res, accessToken, refreshToken, accessMaxAge, refreshMaxAge);

    res.status(200).send({
      error: false,
      user,
    });
  },

  refresh: async (req: Request, res: Response): Promise<void> => {
    const refreshToken: string | undefined =
      req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.bearer?.refresh;

    if (!refreshToken) {
      res.errorStatusCode = 401;
      throw new Error("You must provide the refresh token");
    }

    const refreshData = jwt.verify(
      refreshToken,
      process.env.REFRESH_KEY ?? ""
    ) as { id?: string };

    if (!refreshData?.id) {
      res.errorStatusCode = 401;
      throw new Error("JWT refresh data is wrong");
    }

    const user = await User.findOne({ _id: refreshData.id, isDeleted: false });
    if (!user || !user.isActive) {
      res.errorStatusCode = 401;
      throw new Error("User is invalid or inactive");
    }

    const payload: AuthUserPayload = {
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
      isActive: user.isActive,
      isAdmin: user.isAdmin,
      isStaff: user.isStaff,
    };

    const { accessToken, accessMaxAge } = signAuthTokens(payload);
    res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(accessMaxAge));

    res.status(200).send({
      error: false,
      message: "Access token refreshed",
    });
  },

  logout: async (_req: Request, res: Response): Promise<void> => {
    clearAuthCookies(res);

    res.status(200).send({
      error: false,
      message: "Logged out successfully",
    });
  },
};