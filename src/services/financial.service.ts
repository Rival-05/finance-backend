import { Prisma, RecordType, Role } from "@prisma/client";
import { prisma } from "../utils/prisma";

type AuthUser = {
  id: string;
  role: Role;
};

type CreateRecordInput = {
  amount: number;
  type: RecordType;
  category: string;
  date: string;
  notes?: string;
};

type UpdateRecordInput = Partial<CreateRecordInput>;

const canAccessRecord = (ownerId: string, user: AuthUser) => {
  if (user.role === Role.ADMIN || user.role === Role.ANALYST) {
    return true;
  }
  return ownerId === user.id;
};

const toNumber = (value: Prisma.Decimal): number => {
  return Number(value.toString());
};

export const createRecord = async (input: CreateRecordInput, user: AuthUser) => {
  const record = await prisma.financialRecord.create({
    data: {
      amount: new Prisma.Decimal(input.amount),
      type: input.type,
      category: input.category,
      date: new Date(input.date),
      notes: input.notes,
      userId: user.id,
    },
  });

  return {
    ...record,
    amount: toNumber(record.amount),
  };
};

export const getRecords = async (user: AuthUser) => {
  const where =
    user.role === Role.ADMIN || user.role === Role.ANALYST
      ? {}
      : { userId: user.id };

  const records = await prisma.financialRecord.findMany({
    where,
    orderBy: { date: "desc" },
  });

  return records.map((record) => ({
    ...record,
    amount: toNumber(record.amount),
  }));
};

export const getRecordById = async (id: string, user: AuthUser) => {
  const record = await prisma.financialRecord.findUnique({ where: { id } });
  if (!record) {
    throw new Error("Record not found");
  }

  if (!canAccessRecord(record.userId, user)) {
    throw new Error("Forbidden");
  }

  return {
    ...record,
    amount: toNumber(record.amount),
  };
};

export const updateRecord = async (id: string, input: UpdateRecordInput, user: AuthUser) => {
  const existing = await prisma.financialRecord.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Record not found");
  }

  if (!canAccessRecord(existing.userId, user)) {
    throw new Error("Forbidden");
  }

  const record = await prisma.financialRecord.update({
    where: { id },
    data: {
      amount: input.amount !== undefined ? new Prisma.Decimal(input.amount) : undefined,
      type: input.type,
      category: input.category,
      date: input.date ? new Date(input.date) : undefined,
      notes: input.notes,
    },
  });

  return {
    ...record,
    amount: toNumber(record.amount),
  };
};

export const deleteRecord = async (id: string, user: AuthUser) => {
  const existing = await prisma.financialRecord.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Record not found");
  }

  if (!canAccessRecord(existing.userId, user)) {
    throw new Error("Forbidden");
  }

  await prisma.financialRecord.delete({ where: { id } });
};

export const getDashboardSummary = async (user: AuthUser) => {
  const where =
    user.role === Role.ADMIN || user.role === Role.ANALYST
      ? {}
      : { userId: user.id };

  const records = await prisma.financialRecord.findMany({ where });

  const totalIncome = records
    .filter((r) => r.type === RecordType.INCOME)
    .reduce((sum, r) => sum + toNumber(r.amount), 0);

  const totalExpenses = records
    .filter((r) => r.type === RecordType.EXPENSE)
    .reduce((sum, r) => sum + toNumber(r.amount), 0);

  const balance = totalIncome - totalExpenses;

  return {
    totalIncome,
    totalExpenses,
    balance,
  };
};
