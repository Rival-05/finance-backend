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

type UserInput = {
    name: string;
    email: string;
    password: string;
    role?: Role;
};

const toSafeUser = (user: {
    id: string;
    name: string;
    email: string;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
}) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

const createUserRecord = async (input: UserInput) => {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
        throw new Error("Email already in use");
    }

    const password = await bcrypt.hash(input.password, 10);

    return prisma.user.create({
        data: {
            name: input.name,
            email: input.email,
            password,
            role: input.role ?? Role.VIEWER,
        },
    });
};

export const signup = async (input: SignupInput) => {
    const user = await createUserRecord(input);

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return {
        token,
        user: toSafeUser(user),
    };
};

export const createUser = async (input: UserInput) => {
    const user = await createUserRecord(input);
    return toSafeUser(user);
};

export const listUsers = async () => {
    const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    return users.map(toSafeUser);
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
        user: toSafeUser(user),
    };
};
