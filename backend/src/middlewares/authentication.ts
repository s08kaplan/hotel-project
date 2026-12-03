import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ACCESS_COOKIE_NAME } from "../helpers/jwtCookies.js";
import type { AuthUserPayload } from "../types/express.js";

export const authentication = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const cookieAccessToken: string | undefined = req.cookies?.[ACCESS_COOKIE_NAME];

  if (cookieAccessToken) {
    try {
      const decoded = jwt.verify(
        cookieAccessToken,
        process.env.ACCESS_KEY ?? ""
      ) as AuthUserPayload;
      req.user = decoded;
      return next();
    } catch {
      req.user = false;
      return next();
    }
  }

  const auth = req.headers?.authorization;
  const tokenParts = auth ? auth.split(" ") : null;

  if (tokenParts && tokenParts.length === 2 && tokenParts[0] === "Bearer") {
    try {
      const accessData = jwt.verify(
        tokenParts[1],
        process.env.ACCESS_KEY ?? ""
      ) as AuthUserPayload;
      req.user = accessData;
    } catch {
      req.user = false;
    }
  }

  next();
};