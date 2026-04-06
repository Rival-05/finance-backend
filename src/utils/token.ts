import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { env } from "../config";

type TokenPayload = {
    id: string;
    email: string;
    role: Role;
};

export const signToken = (payload: TokenPayload): string => {
    const expiresIn = env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"];
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn,
    });
};

export const verifyToken = (token: string): TokenPayload => {
    return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
};
