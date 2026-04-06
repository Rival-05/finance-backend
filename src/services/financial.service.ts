import { Prisma, RecordType, Role } from "@prisma/client";
import { prisma } from "../utils/prisma";
import { RecordFilterInput } from "../validators/record-filter.validator";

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

type SummaryFilterInput = RecordFilterInput;

const canAccessRecord = (ownerId: string, user: AuthUser) => {
  if (user.role === Role.ADMIN || user.role === Role.ANALYST) {
    return true;
  }
  return ownerId === user.id;
};

const toNumber = (value: Prisma.Decimal): number => {
  return Number(value.toString());
};

const buildWhere = (user: AuthUser, filters?: RecordFilterInput): Prisma.FinancialRecordWhereInput => {
  const where: Prisma.FinancialRecordWhereInput =
    user.role === Role.ADMIN || user.role === Role.ANALYST
      ? {}
      : { userId: user.id };

  if (filters?.type) {
    where.type = filters.type;
  }

  if (filters?.category) {
    where.category = filters.category;
  }

  if (filters?.startDate || filters?.endDate) {
    where.date = {};
    if (filters.startDate) {
      where.date.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      where.date.lte = new Date(filters.endDate);
    }
  }

  return where;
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

export const getRecords = async (user: AuthUser, filters?: RecordFilterInput) => {
  const where = buildWhere(user, filters);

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

export const getDashboardSummary = async (user: AuthUser, filters?: SummaryFilterInput) => {
  const where = buildWhere(user, filters);

  const records = await prisma.financialRecord.findMany({ where });

  const totalIncome = records
    .filter((r) => r.type === RecordType.INCOME)
    .reduce((sum, r) => sum + toNumber(r.amount), 0);

  const totalExpenses = records
    .filter((r) => r.type === RecordType.EXPENSE)
    .reduce((sum, r) => sum + toNumber(r.amount), 0);

  const balance = totalIncome - totalExpenses;

  const groupedByCategory = await prisma.financialRecord.groupBy({
    by: ["category"],
    where,
    _sum: {
      amount: true,
    },
  });

  return {
    totalIncome,
    totalExpenses,
    balance,
    categoryTotals: groupedByCategory.map((item) => ({
      category: item.category,
      total: toNumber(item._sum.amount ?? new Prisma.Decimal(0)),
    })),
  };
};
