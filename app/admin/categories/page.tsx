"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader2, Plus, Edit, Trash2, Tag } from "lucide-react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { useApi } from "@/hooks/use-api"
import { CategoriesService } from "@/lib/categories-service"
import type { CategoryResponse, CategoryRequest } from "@/types/auth"
import { useToast } from "@/hooks/use-toast"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  // Create/Edit modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryResponse | null>(null)
  const [formData, setFormData] = useState<CategoryRequest>({ name: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  // Delete state
  const [deletingCategory, setDeletingCategory] = useState<CategoryResponse | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { apiCall } = useApi()
  const { toast } = useToast()

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setIsLoading(true)
      setError("")

      console.log("Loading categories...")
      const data = await CategoriesService.getCategories(apiCall)
      console.log("Categories loaded:", data)

      setCategories(data)
    } catch (err) {
      console.error("Error loading categories:", err)
      setError(err instanceof Error ? err.message : "Failed to load categories")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCategory = async () => {
    if (!formData.name.trim()) {
      setFormError("Category name is required")
      return
    }

    try {
      setIsSubmitting(true)
      setFormError("")

      const newCategory = await CategoriesService.createCategory(formData, apiCall)

      setCategories((prev) => [...prev, newCategory])
      setIsCreateModalOpen(false)
      setFormData({ name: "" })

      toast({
        title: "Success!",
        description: `Category "${newCategory.name}" has been created.`,
      })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create category")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditCategory = async () => {
    if (!editingCategory || !formData.name.trim()) {
      setFormError("Category name is required")
      return
    }

    try {
      setIsSubmitting(true)
      setFormError("")

      const updatedCategory = await CategoriesService.updateCategory(editingCategory.id, formData, apiCall)

      setCategories((prev) => prev.map((cat) => (cat.id === editingCategory.id ? updatedCategory : cat)))
      setIsEditModalOpen(false)
      setEditingCategory(null)
      setFormData({ name: "" })

      toast({
        title: "Success!",
        description: `Category has been updated to "${updatedCategory.name}".`,
      })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to update category")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCategory = async () => {
    if (!deletingCategory) return

    try {
      setIsDeleting(true)

      await CategoriesService.deleteCategory(deletingCategory.id, apiCall)

      setCategories((prev) => prev.filter((cat) => cat.id !== deletingCategory.id))
      setDeletingCategory(null)

      toast({
        title: "Success!",
        description: `Category "${deletingCategory.name}" has been deleted.`,
      })
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to delete category",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const openCreateModal = () => {
    setFormData({ name: "" })
    setFormError("")
    setIsCreateModalOpen(true)
  }

  const openEditModal = (category: CategoryResponse) => {
    setEditingCategory(category)
    setFormData({ name: category.name })
    setFormError("")
    setIsEditModalOpen(true)
  }

  const closeModals = () => {
    setIsCreateModalOpen(false)
    setIsEditModalOpen(false)
    setEditingCategory(null)
    setFormData({ name: "" })
    setFormError("")
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-600">Manage produce categories for organizing products</p>
        </div>

        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === "development" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-yellow-800">Debug Info:</h3>
            <p className="text-xs text-yellow-700">
              Environment: {process.env.NODE_ENV} | Mock Data: {process.env.NEXT_PUBLIC_USE_MOCK_DATA} | Total
              Categories: {categories.length}
            </p>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Tag className="mr-2 h-5 w-5" />
                All Categories ({categories.length})
              </div>
              <Button onClick={openCreateModal}>
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </CardTitle>
            <CardDescription>Organize your products with categories</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                <span>Loading categories...</span>
              </div>
            ) : categories.length === 0 ? (
              <div className="text-center py-12">
                <Tag className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No categories yet</h3>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                  Create your first category to start organizing products on your platform.
                </p>
                <Button onClick={openCreateModal}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Category
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="w-32">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Tag className="h-4 w-4 text-gray-400" />
                            <span className="font-medium">{category.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => openEditModal(category)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeletingCategory(category)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Category</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete the category "{category.name}"? This action cannot
                                    be undone and will fail if the category is currently in use by products.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setDeletingCategory(null)}>
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={handleDeleteCategory}
                                    disabled={isDeleting}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    {isDeleting ? (
                                      <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Deleting...
                                      </>
                                    ) : (
                                      "Delete"
                                    )}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create Category Modal */}
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Category</DialogTitle>
              <DialogDescription>Create a new category to organize your products.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {formError && (
                <Alert variant="destructive">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}
              <div>
                <Label htmlFor="categoryName">Category Name</Label>
                <Input
                  id="categoryName"
                  placeholder="e.g., Vegetables, Fruits, Grains"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ name: e.target.value })
                    if (formError) setFormError("")
                  }}
                  disabled={isSubmitting}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModals} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleCreateCategory} disabled={isSubmitting || !formData.name.trim()}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Category
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Category Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Category</DialogTitle>
              <DialogDescription>Update the category name.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {formError && (
                <Alert variant="destructive">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}
              <div>
                <Label htmlFor="editCategoryName">Category Name</Label>
                <Input
                  id="editCategoryName"
                  placeholder="e.g., Vegetables, Fruits, Grains"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ name: e.target.value })
                    if (formError) setFormError("")
                  }}
                  disabled={isSubmitting}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModals} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleEditCategory} disabled={isSubmitting || !formData.name.trim()}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Edit className="mr-2 h-4 w-4" />
                    Update Category
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  )
}
