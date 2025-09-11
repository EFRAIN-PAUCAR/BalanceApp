"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import type { Expense, Budget } from "@/lib/storage"
import {
  formatCurrency,
  getTotalExpenses,
  getExpensesByCategory,
  getWeeklyExpenses,
  getMonthlyExpenses,
} from "@/lib/expense-utils"
import { TrendingUp, Calendar, PieChart, AlertTriangle } from "lucide-react"

interface ExpenseSummaryProps {
  expenses: Expense[]
  budget: Budget
}

export function ExpenseSummary({ expenses, budget }: ExpenseSummaryProps) {
  const summaryData = useMemo(() => {
    const weeklyExpenses = getWeeklyExpenses(expenses)
    const monthlyExpenses = getMonthlyExpenses(expenses)

    const weeklyTotal = getTotalExpenses(weeklyExpenses)
    const monthlyTotal = getTotalExpenses(monthlyExpenses)
    const totalExpenses = getTotalExpenses(expenses)

    const expensesByCategory = getExpensesByCategory(expenses)
    const topCategory = Object.entries(expensesByCategory).sort(([, a], [, b]) => b - a)[0]

    // Budget alerts
    const weeklyBudgetUsed = budget.weekly > 0 ? (weeklyTotal / budget.weekly) * 100 : 0
    const monthlyBudgetUsed = budget.monthly > 0 ? (monthlyTotal / budget.monthly) * 100 : 0

    const weeklyAlert = weeklyBudgetUsed > 100
    const monthlyAlert = monthlyBudgetUsed > 100
    const weeklyWarning = weeklyBudgetUsed > 80 && weeklyBudgetUsed <= 100
    const monthlyWarning = monthlyBudgetUsed > 80 && monthlyBudgetUsed <= 100

    return {
      weeklyTotal,
      monthlyTotal,
      totalExpenses,
      weeklyExpenses: weeklyExpenses.length,
      monthlyExpenses: monthlyExpenses.length,
      totalCount: expenses.length,
      topCategory,
      weeklyBudgetUsed: Math.min(weeklyBudgetUsed, 100),
      monthlyBudgetUsed: Math.min(monthlyBudgetUsed, 100),
      weeklyAlert,
      monthlyAlert,
      weeklyWarning,
      monthlyWarning,
      expensesByCategory,
    }
  }, [expenses, budget])

  return (
    <div className="space-y-6">
      {/* Budget Alerts */}
      {(summaryData.weeklyAlert ||
        summaryData.monthlyAlert ||
        summaryData.weeklyWarning ||
        summaryData.monthlyWarning) && (
        <div className="space-y-2">
          {summaryData.weeklyAlert && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                ¡Has superado tu presupuesto semanal! Gastaste {formatCurrency(summaryData.weeklyTotal)} de{" "}
                {formatCurrency(budget.weekly)}.
              </AlertDescription>
            </Alert>
          )}

          {summaryData.monthlyAlert && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                ¡Has superado tu presupuesto mensual! Gastaste {formatCurrency(summaryData.monthlyTotal)} de{" "}
                {formatCurrency(budget.monthly)}.
              </AlertDescription>
            </Alert>
          )}

          {summaryData.weeklyWarning && !summaryData.weeklyAlert && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Cuidado: Has usado el {summaryData.weeklyBudgetUsed.toFixed(1)}% de tu presupuesto semanal.
              </AlertDescription>
            </Alert>
          )}

          {summaryData.monthlyWarning && !summaryData.monthlyAlert && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Cuidado: Has usado el {summaryData.monthlyBudgetUsed.toFixed(1)}% de tu presupuesto mensual.
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total General</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summaryData.totalExpenses)}</div>
            <p className="text-xs text-muted-foreground">{summaryData.totalCount} gastos registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Esta Semana</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summaryData.weeklyTotal)}</div>
            <p className="text-xs text-muted-foreground">{summaryData.weeklyExpenses} gastos esta semana</p>
            {budget.weekly > 0 && (
              <div className="mt-2">
                <Progress value={summaryData.weeklyBudgetUsed} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {summaryData.weeklyBudgetUsed.toFixed(1)}% del presupuesto semanal
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Este Mes</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summaryData.monthlyTotal)}</div>
            <p className="text-xs text-muted-foreground">{summaryData.monthlyExpenses} gastos este mes</p>
            {budget.monthly > 0 && (
              <div className="mt-2">
                <Progress value={summaryData.monthlyBudgetUsed} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {summaryData.monthlyBudgetUsed.toFixed(1)}% del presupuesto mensual
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categoría Principal</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {summaryData.topCategory ? (
              <>
                <div className="text-2xl font-bold">{formatCurrency(summaryData.topCategory[1])}</div>
                <Badge variant="secondary" className="mt-1">
                  {summaryData.topCategory[0]}
                </Badge>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">No hay gastos registrados</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      {Object.keys(summaryData.expensesByCategory).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-accent" />
              Gastos por Categoría
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(summaryData.expensesByCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([category, amount]) => {
                  const percentage = (amount / summaryData.totalExpenses) * 100
                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{category}</span>
                        <div className="text-right">
                          <span className="text-sm font-bold">{formatCurrency(amount)}</span>
                          <span className="text-xs text-muted-foreground ml-2">({percentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
