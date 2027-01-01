import { AppError, type AppErrorCode } from "./app-error";

export type PublicErrorCode = AppErrorCode | "INTERNAL_ERROR";

export type PublicError = {
  code: PublicErrorCode;
};

export function toPublicError(error: unknown): PublicError {
  if (error instanceof AppError) {
    return {
      code: error.code,
    };
  }

  return {
    code: "INTERNAL_ERROR",
  };
}
