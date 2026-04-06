import bcrypt from "bcrypt";
import { Role } from "@prisma/client";
import { prisma } from "../utils/prisma";
import { signToken } from "../utils/token";

type SignupInput = {
    name: string;
    email: string;
    password: string;
    role?: Role;
};

type LoginInput = {
    email: string;
    password: string;
};

export const signup = async (input: SignupInput) => {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
        throw new Error("Email already in use");
    }

    const password = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
        data: {
            name: input.name,
            email: input.email,
            password,
            role: input.role ?? Role.VIEWER,
        },
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

export const login = async (input: LoginInput) => {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
        throw new Error("Invalid credentials");
    }

    const matched = await bcrypt.compare(input.password, user.password);
    if (!matched) {
        throw new Error("Invalid credentials");
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};
