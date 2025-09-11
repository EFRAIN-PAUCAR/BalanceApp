"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  EXPENSE_CATEGORIES,
  validateExpenseAmount,
  validateExpenseCategory,
  validateExpenseDescription,
} from "@/lib/expense-utils"
import type { Expense } from "@/lib/storage"
import { PlusCircle, AlertCircle } from "lucide-react"

interface ExpenseFormProps {
  onAddExpense: (expense: Omit<Expense, "id" | "createdAt">) => void
  loading?: boolean
}

interface FormErrors {
  amount?: string
  category?: string
  description?: string
  general?: string
}

export function ExpenseForm({ onAddExpense, loading = false }: ExpenseFormProps) {
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Validate amount
    const amountError = validateExpenseAmount(formData.amount)
    if (amountError) newErrors.amount = amountError

    // Validate category
    const categoryError = validateExpenseCategory(formData.category)
    if (categoryError) newErrors.category = categoryError

    // Validate description
    const descriptionError = validateExpenseDescription(formData.description)
    if (descriptionError) newErrors.description = descriptionError

    // Validate date
    if (!formData.date) {
      newErrors.general = "La fecha es requerida"
    }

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
      await onAddExpense({
        amount: Number.parseFloat(formData.amount),
        category: formData.category,
        description: formData.description,
        date: formData.date,
      })

      // Reset form on success
      setFormData({
        amount: "",
        category: "",
        description: "",
        date: new Date().toISOString().split("T")[0],
      })
    } catch (error) {
      setErrors({
        general: error instanceof Error ? error.message : "Error al agregar el gasto",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Clear field-specific error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-accent" />
          Agregar Nuevo Gasto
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
              <Label htmlFor="amount">Monto *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                max="999999"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", e.target.value)}
                className={errors.amount ? "border-destructive" : ""}
                disabled={isSubmitting || loading}
              />
              {errors.amount && <p className="text-sm text-destructive">{errors.amount}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoría *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange("category", value)}
                disabled={isSubmitting || loading}
              >
                <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Fecha *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange("date", e.target.value)}
              disabled={isSubmitting || loading}
              max={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción *</Label>
            <Textarea
              id="description"
              placeholder="Describe el gasto..."
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className={errors.description ? "border-destructive" : ""}
              disabled={isSubmitting || loading}
              maxLength={100}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              {errors.description && <span className="text-destructive">{errors.description}</span>}
              <span className="ml-auto">{formData.description.length}/100</span>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting || loading}>
            {isSubmitting ? "Agregando..." : "Agregar Gasto"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
