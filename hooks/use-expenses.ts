"use client"

import { useState, useEffect, useCallback } from "react"
import { type Expense, type Budget, storageService } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

export const useExpenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [budget, setBudget] = useState<Budget>({ monthly: 0, weekly: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        const loadedExpenses = storageService.getExpenses()
        const loadedBudget = storageService.getBudget()

        setExpenses(loadedExpenses)
        setBudget(loadedBudget)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Error desconocido"
        setError(errorMessage)
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [toast])

  // Add expense
  const addExpense = useCallback(
    (expenseData: Omit<Expense, "id" | "createdAt">) => {
      try {
        const newExpense: Expense = {
          ...expenseData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        }

        const updatedExpenses = [newExpense, ...expenses]
        setExpenses(updatedExpenses)
        storageService.saveExpenses(updatedExpenses)

        toast({
          title: "Gasto agregado",
          description: "El gasto se ha registrado correctamente",
        })

        return newExpense
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Error al agregar gasto"
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        })
        throw err
      }
    },
    [expenses, toast],
  )

  // Delete expense
  const deleteExpense = useCallback(
    (id: string) => {
      try {
        const updatedExpenses = expenses.filter((expense) => expense.id !== id)
        setExpenses(updatedExpenses)
        storageService.saveExpenses(updatedExpenses)

        toast({
          title: "Gasto eliminado",
          description: "El gasto se ha eliminado correctamente",
        })
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Error al eliminar gasto"
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        })
      }
    },
    [expenses, toast],
  )

  // Update budget
  const updateBudget = useCallback(
    (newBudget: Budget) => {
      try {
        setBudget(newBudget)
        storageService.saveBudget(newBudget)

        toast({
          title: "Presupuesto actualizado",
          description: "Los límites de presupuesto se han guardado",
        })
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Error al actualizar presupuesto"
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  // Clear all data
  const clearAllData = useCallback(() => {
    try {
      storageService.clearAll()
      setExpenses([])
      setBudget({ monthly: 0, weekly: 0 })

      toast({
        title: "Datos eliminados",
        description: "Todos los datos se han eliminado correctamente",
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al eliminar datos"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }, [toast])

  return {
    expenses,
    budget,
    loading,
    error,
    addExpense,
    deleteExpense,
    updateBudget,
    clearAllData,
  }
}
