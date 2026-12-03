import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";

export const errorHandler: ErrorRequestHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode = res.errorStatusCode || 500;
  res.status(statusCode).send({
    error: true,
    message: err.message,
    cause: err.cause,
    body: req.body,
  });
};