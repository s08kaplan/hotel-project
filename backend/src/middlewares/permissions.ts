import type { NextFunction, Request, Response } from "express";

export const permissions = {
  isLogin: (req: Request, res: Response, next: NextFunction): void => {
    if (req.user && req.user.isActive) {
      next();
    } else {
      res.errorStatusCode = 403;
      throw new Error("You must login first.");
    }
  },

  isAdmin: (req: Request, res: Response, next: NextFunction): void => {
    if (req.user && req.user.isActive && req.user.isAdmin) {
      next();
    } else {
      res.errorStatusCode = 403;
      throw new Error("You must login and must be admin.");
    }
  },

  isStaff: (req: Request, res: Response, next: NextFunction): void => {
    if (req.user && req.user.isActive && (req.user.isAdmin || req.user.isStaff)) {
      next();
    } else {
      res.errorStatusCode = 403;
      throw new Error("You must login and must be admin or staff.");
    }
  },
};