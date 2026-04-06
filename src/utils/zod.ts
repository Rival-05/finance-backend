import { ZodError } from "zod";

export const formatZodError = (error: ZodError): string[] => {
  return error.issues.map((issue) => {
    const path = issue.path.length ? issue.path.join(".") : "root";
    return `${path}: ${issue.message}`;
  });
};
