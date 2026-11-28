import { FastifyRequest, FastifyReply } from "fastify";
import { expensesService } from "./expenses.service.js";
import { validateCreateExpenseInput } from "./expenses.validator.js";

// GET /api/expenses
export async function getExpensesHandler(request: FastifyRequest, reply: FastifyReply) {
  const { month } = (request.query as { month?: string }) || {};
  const summary = await expensesService.listExpenses(month);
  return reply.send({
    success: true,
    totalAmount: summary.totalAmount,
    count: summary.count,
    data: summary.data,
  });
}

// POST /api/expenses
export async function createExpenseHandler(request: FastifyRequest, reply: FastifyReply) {
  const validation = await validateCreateExpenseInput(request.body);
  if (!validation.isValid) {
    return reply.status(400).send({
      success: false,
      error: "Validation failed",
      details: validation.errors,
    });
  }

  const record = await expensesService.createExpense(validation.data as any);
  return reply.status(201).send({
    success: true,
    message: "Expense recorded",
    data: record,
  });
}
