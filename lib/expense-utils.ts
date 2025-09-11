import type { Expense } from "./storage"

export const EXPENSE_CATEGORIES = [
  "Alimentación",
  "Transporte",
  "Entretenimiento",
  "Salud",
  "Educación",
  "Compras",
  "Servicios",
  "Otros",
] as const

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export const validateExpenseAmount = (amount: string): string | null => {
  if (!amount.trim()) {
    return "El monto es requerido"
  }

  const numAmount = Number.parseFloat(amount)
  if (isNaN(numAmount)) {
    return "El monto debe ser un número válido"
  }

  if (numAmount <= 0) {
    return "El monto debe ser mayor a 0"
  }

  if (numAmount > 999999) {
    return "El monto es demasiado alto"
  }

  return null
}

export const validateExpenseCategory = (category: string): string | null => {
  if (!category.trim()) {
    return "La categoría es requerida"
  }

  if (!EXPENSE_CATEGORIES.includes(category as ExpenseCategory)) {
    return "Categoría no válida"
  }

  return null
}

export const validateExpenseDescription = (description: string): string | null => {
  if (!description.trim()) {
    return "La descripción es requerida"
  }

  if (description.length > 100) {
    return "La descripción no puede exceder 100 caracteres"
  }

  return null
}

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("es-PE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export const getTotalExpenses = (expenses: Expense[]): number => {
  return expenses.reduce((total, expense) => total + expense.amount, 0)
}

export const getExpensesByCategory = (expenses: Expense[]): Record<string, number> => {
  return expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )
}

export const getExpensesInDateRange = (expenses: Expense[], startDate: Date, endDate: Date): Expense[] => {
  return expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    return expenseDate >= startDate && expenseDate <= endDate
  })
}

export const getWeeklyExpenses = (expenses: Expense[]): Expense[] => {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay())
  weekStart.setHours(0, 0, 0, 0)

  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)

  return getExpensesInDateRange(expenses, weekStart, weekEnd)
}

export const getMonthlyExpenses = (expenses: Expense[]): Expense[] => {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  return getExpensesInDateRange(expenses, monthStart, monthEnd)
}
