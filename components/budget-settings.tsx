"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Budget } from "@/lib/storage"
import { formatCurrency } from "@/lib/expense-utils"
import { Settings, Save, AlertCircle } from "lucide-react"

interface BudgetSettingsProps {
  budget: Budget
  onUpdateBudget: (budget: Budget) => void
  loading?: boolean
}

interface BudgetErrors {
  weekly?: string
  monthly?: string
  general?: string
}

export function BudgetSettings({ budget, onUpdateBudget, loading = false }: BudgetSettingsProps) {
  const [formData, setFormData] = useState({
    weekly: budget.weekly.toString(),
    monthly: budget.monthly.toString(),
  })

  const [errors, setErrors] = useState<BudgetErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateBudget = (value: string, type: "weekly" | "monthly"): string | null => {
    if (!value.trim()) {
      return null // Allow empty values (0 budget)
    }

    const numValue = Number.parseFloat(value)
    if (isNaN(numValue)) {
      return "Debe ser un número válido"
    }

    if (numValue < 0) {
      return "El presupuesto no puede ser negativo"
    }

    if (numValue > 999999) {
      return "El presupuesto es demasiado alto"
    }

    // Validate weekly vs monthly relationship
    if (type === "weekly" && formData.monthly) {
      const monthlyValue = Number.parseFloat(formData.monthly)
      if (!isNaN(monthlyValue) && numValue * 4.33 > monthlyValue * 1.5) {
        return "El presupuesto semanal parece muy alto comparado con el mensual"
      }
    }

    return null
  }

  const validateForm = (): boolean => {
    const newErrors: BudgetErrors = {}

    const weeklyError = validateBudget(formData.weekly, "weekly")
    if (weeklyError) newErrors.weekly = weeklyError

    const monthlyError = validateBudget(formData.monthly, "monthly")
    if (monthlyError) newErrors.monthly = monthlyError

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      const newBudget: Budget = {
        weekly: formData.weekly ? Number.parseFloat(formData.weekly) : 0,
        monthly: formData.monthly ? Number.parseFloat(formData.monthly) : 0,
      }

      await onUpdateBudget(newBudget)
    } catch (error) {
      setErrors({
        general: error instanceof Error ? error.message : "Error al actualizar el presupuesto",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: "weekly" | "monthly", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const resetToDefaults = () => {
    setFormData({ weekly: "0", monthly: "0" })
    setErrors({})
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-accent" />
          Configuración de Presupuesto
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.general && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weekly-budget">Presupuesto Semanal</Label>
              <Input
                id="weekly-budget"
                type="number"
                step="0.01"
                min="0"
                max="999999"
                placeholder="0.00"
                value={formData.weekly}
                onChange={(e) => handleInputChange("weekly", e.target.value)}
                className={errors.weekly ? "border-destructive" : ""}
                disabled={isSubmitting || loading}
              />
              {errors.weekly && <p className="text-sm text-destructive">{errors.weekly}</p>}
              {budget.weekly > 0 && (
                <p className="text-sm text-muted-foreground">Actual: {formatCurrency(budget.weekly)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="monthly-budget">Presupuesto Mensual</Label>
              <Input
                id="monthly-budget"
                type="number"
                step="0.01"
                min="0"
                max="999999"
                placeholder="0.00"
                value={formData.monthly}
                onChange={(e) => handleInputChange("monthly", e.target.value)}
                className={errors.monthly ? "border-destructive" : ""}
                disabled={isSubmitting || loading}
              />
              {errors.monthly && <p className="text-sm text-destructive">{errors.monthly}</p>}
              {budget.monthly > 0 && (
                <p className="text-sm text-muted-foreground">Actual: {formatCurrency(budget.monthly)}</p>
              )}
            </div>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Establece límites de presupuesto para recibir alertas cuando te acerques o superes estos montos. Deja en 0
              para desactivar las alertas de esa categoría.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1" disabled={isSubmitting || loading}>
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? "Guardando..." : "Guardar Presupuesto"}
            </Button>

            <Button type="button" variant="outline" onClick={resetToDefaults} disabled={isSubmitting || loading}>
              Limpiar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
