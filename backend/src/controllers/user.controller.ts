import type { Request, Response } from "express";
import { User } from "../models/user.model.js";
import { attachAuthCookies, signAuthTokens } from "../helpers/jwtCookies.js";
import type { AuthUserPayload } from "../types/express.js";

export const userController = {
  list: async (req: Request, res: Response): Promise<void> => {
    const hasCookieAuth = Boolean(req.cookies?.accessToken);
    const auth = req.headers?.authorization || null;
    const bearerToken = auth?.startsWith("Bearer ") ? auth.split(" ")[1] : null;

    if (!hasCookieAuth && !bearerToken && !req.user) {
      res.errorStatusCode = 401;
      throw new Error("Please log in first");
    }

    const customFilters =
      req.user && (req.user.isAdmin || req.user.isStaff)
        ? {}
        : { isDeleted: false };

    const data = await User.find(customFilters);
    res.status(200).send({
      error: false,
      data,
    });
  },

  create: async (req: Request, res: Response): Promise<void> => {
    req.body.isAdmin = false;
    req.body.isStaff = false;

    const data = await User.create(req.body);

    const payload: AuthUserPayload = {
      _id: data._id.toString(),
      username: data.username,
      email: data.email,
      isActive: data.isActive,
      isAdmin: data.isAdmin,
      isStaff: data.isStaff,
    };

    const { accessToken, refreshToken, accessMaxAge, refreshMaxAge } =
      signAuthTokens(payload);

    attachAuthCookies(res, accessToken, refreshToken, accessMaxAge, refreshMaxAge);

    res.status(201).send({
      error: false,
      data,
    });
  },

  read: async (req: Request, res: Response): Promise<void> => {
    const currentUser = req.user || undefined;
    const customFilters =
      currentUser && (currentUser.isAdmin || currentUser.isStaff)
        ? { _id: req.params.userId }
        : { _id: currentUser?._id };

    const data = await User.findOne({ ...customFilters, isDeleted: false });
    res.status(200).send({
      error: false,
      data,
    });
  },

  update: async (req: Request, res: Response): Promise<void> => {
    const currentUser = req.user || undefined;

    if (!currentUser?.isAdmin) {
      delete req.body.isActive;
      delete req.body.isAdmin;
      delete req.body.isStaff;
    }

    const customFilter =
      currentUser && (currentUser.isAdmin || currentUser.isStaff)
        ? { _id: req.params.userId }
        : { _id: currentUser?._id };

    await User.updateOne(customFilter, req.body, { runValidators: true });
    const updated = await User.findOne(customFilter);

    res.status(202).send({
      error: false,
      data: updated,
    });
  },

  delete: async (req: Request, res: Response): Promise<void> => {
    const result = await User.updateOne(
      { _id: req.params.userId },
      { isDeleted: true, isActive: false }
    );

    res.status(result.matchedCount ? 204 : 404).send({
      error: !result.matchedCount,
      data: result,
    });
  },
};