"use client"

import { useState, useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AdminLayout } from "@/components/admin/admin-layout"
import { FarmersTable } from "@/components/admin/farmers-table"
import { useApi } from "@/hooks/use-api"
import { FarmerService } from "@/lib/farmer-service"
import type { FarmerResponse, PaginatedResponse } from "@/types/auth"

export default function FarmersPage() {
  const [farmersData, setFarmersData] = useState<PaginatedResponse<FarmerResponse>>({
    content: [],
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    size: 20,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const { apiCall } = useApi()

  const loadFarmers = async (page = 0, size = 20) => {
    try {
      setIsLoading(true)
      setError("")

      // Debug logging
      console.log("Environment:", process.env.NODE_ENV)
      console.log("Use Mock Data:", process.env.NEXT_PUBLIC_USE_MOCK_DATA)
      console.log("Loading farmers with params:", { page, size })

      const data = await FarmerService.getFarmers(apiCall, { page, size })
      console.log("Received farmers data:", data)

      setFarmersData(data)
    } catch (err) {
      console.error("Error loading farmers:", err)
      setError(err instanceof Error ? err.message : "Failed to load farmers")
      // Set empty data on error
      setFarmersData({
        content: [],
        currentPage: 0,
        totalPages: 0,
        totalElements: 0,
        size: 20,
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadFarmers()
  }, [])

  const handlePageChange = (page: number) => {
    loadFarmers(page, farmersData.size)
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Farmers</h1>
          <p className="text-gray-600">Manage farmer accounts on the platform</p>
        </div>

        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === "development" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-yellow-800">Debug Info:</h3>
            <p className="text-xs text-yellow-700">
              Environment: {process.env.NODE_ENV} | Mock Data: {process.env.NEXT_PUBLIC_USE_MOCK_DATA} | Total Farmers:{" "}
              {farmersData.totalElements}
            </p>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <FarmersTable data={farmersData} isLoading={isLoading} onPageChange={handlePageChange} />
      </div>
    </AdminLayout>
  )
}
