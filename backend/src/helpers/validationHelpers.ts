import { pbkdf2Sync } from "node:crypto";

const loopCount = 10_000;
const charCount = 32;
const encType = "sha512";

export const encryptFunc = (raw: string): string => {
  const keyCode = process.env.SECRET_KEY ?? "";
  return pbkdf2Sync(raw, keyCode, loopCount, charCount, encType).toString("hex");
};

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,20}$/;

export const passwordEncrypt = (password: string): string => {
  if (passwordRegex.test(password)) {
    return encryptFunc(password);
  }
  throw new Error("Please provide the credentials for your password");
};

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const emailValidate = (email: string): string => {
  if (emailRegex.test(email)) {
    return email;
  }
  throw new Error("Please check your email");
};