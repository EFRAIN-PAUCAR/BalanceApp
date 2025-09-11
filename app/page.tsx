"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ExpenseForm } from "@/components/expense-form"
import { ExpenseList } from "@/components/expense-list"
import { ExpenseSummary } from "@/components/expense-summary"
import { BudgetSettings } from "@/components/budget-settings"
import { useExpenses } from "@/hooks/use-expenses"
import { Toaster } from "@/components/ui/toaster"
import { Calculator, List, BarChart3, Settings, Trash2, AlertCircle, Loader2 } from "lucide-react"

export default function ExpenseTrackerApp() {
  const { expenses, budget, loading, error, addExpense, deleteExpense, updateBudget, clearAllData } = useExpenses()

  const [activeTab, setActiveTab] = useState("add")

  const handleClearAllData = () => {
    const confirmed = window.confirm(
      "¿Estás seguro de que quieres eliminar todos los datos? Esta acción no se puede deshacer.",
    )

    if (confirmed) {
      clearAllData()
      setActiveTab("add")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Cargando aplicación...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Control de Gastos Personales</h1>
          <p className="text-muted-foreground text-lg">
            Gestiona tus finanzas de manera inteligente y mantén el control de tus gastos diarios
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="add" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">Agregar</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Lista</span>
            </TabsTrigger>
            <TabsTrigger value="summary" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Resumen</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Configuración</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="add" className="space-y-6">
            <ExpenseForm onAddExpense={addExpense} loading={loading} />
          </TabsContent>

          <TabsContent value="list" className="space-y-6">
            <ExpenseList expenses={expenses} onDeleteExpense={deleteExpense} loading={loading} />
          </TabsContent>

          <TabsContent value="summary" className="space-y-6">
            <ExpenseSummary expenses={expenses} budget={budget} />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <BudgetSettings budget={budget} onUpdateBudget={updateBudget} loading={loading} />

            {/* Danger Zone */}
            <div className="border border-destructive/20 rounded-lg p-6 bg-destructive/5">
              <h3 className="text-lg font-semibold text-destructive mb-2 flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                Zona de Peligro
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Esta acción eliminará permanentemente todos tus gastos y configuraciones. No se puede deshacer.
              </p>
              <Button variant="destructive" onClick={handleClearAllData} disabled={loading}>
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar Todos los Datos
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border">
          <div className="text-center text-sm text-muted-foreground">
            <p>Control de Gastos Personales - 2025 - Proyecto Construccion de Software</p>
          </div>
        </footer>
      </div>

      <Toaster />
    </div>
  )
}
