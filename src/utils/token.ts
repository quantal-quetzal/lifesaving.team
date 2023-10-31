import { env } from "@/env.mjs";
import jwt from "jsonwebtoken";

const SECRET = env.NEXTAUTH_SECRET;

// Add actions here if required
type Action = "confirm-order";

export const createJsonWebToken = ({
  id,
  action,
  expiresIn = "24h",
}: {
  id: string;
  action: Action;
  /**
   * In https://github.com/vercel/ms format (e.g. 60, "2 days", "10h", "7d")
   * */
  expiresIn?: string | number;
}) => {
  const token = jwt.sign({ action }, SECRET, { expiresIn, subject: id });
  return token;
};

type ValidationResponse =
  | { success: true; data: { id: string } }
  | { success: false; error?: Error };

export const validateJsonWebToken = ({
  tokenToValidate,
  expectedAction,
}: {
  tokenToValidate: string;
  expectedAction: Action;
}): ValidationResponse => {
  try {
    const decoded = jwt.verify(tokenToValidate, SECRET);
    if (
      typeof decoded === "object" &&
      decoded.action == expectedAction &&
      !!decoded.sub
    ) {
      return {
        success: true,
        data: { id: decoded.sub },
      };
    } else {
      throw new Error("Invalid token action");
    }
  } catch (err) {
    return {
      success: false,
      error: err as Error,
    };
  }
};
