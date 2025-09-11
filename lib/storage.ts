export interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  createdAt: string
}

export interface Budget {
  monthly: number
  weekly: number
}

const STORAGE_KEYS = {
  EXPENSES: "expense-tracker-expenses",
  BUDGET: "expense-tracker-budget",
} as const

class StorageError extends Error {
  constructor(
    message: string,
    public operation: string,
  ) {
    super(message)
    this.name = "StorageError"
  }
}

export const storageService = {
  getExpenses(): Expense[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EXPENSES)
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error("Error loading expenses:", error)
      throw new StorageError("No se pudieron cargar los gastos", "read")
    }
  },

  saveExpenses(expenses: Expense[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses))
    } catch (error) {
      console.error("Error saving expenses:", error)
      throw new StorageError("No se pudieron guardar los gastos", "write")
    }
  },

  getBudget(): Budget {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BUDGET)
      return data ? JSON.parse(data) : { monthly: 0, weekly: 0 }
    } catch (error) {
      console.error("Error loading budget:", error)
      throw new StorageError("No se pudo cargar el presupuesto", "read")
    }
  },

  saveBudget(budget: Budget): void {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, JSON.stringify(budget))
    } catch (error) {
      console.error("Error saving budget:", error)
      throw new StorageError("No se pudo guardar el presupuesto", "write")
    }
  },

  clearAll(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.EXPENSES)
      localStorage.removeItem(STORAGE_KEYS.BUDGET)
    } catch (error) {
      console.error("Error clearing data:", error)
      throw new StorageError("No se pudieron limpiar los datos", "clear")
    }
  },
}
