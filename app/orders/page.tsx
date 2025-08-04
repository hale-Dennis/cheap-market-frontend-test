"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Loader2, Package, ArrowLeft, LogOut, Calendar, DollarSign, Eye, ShoppingBag } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { OrdersService } from "@/lib/orders-service"
import type { OrderHistoryResponse, OrderStatus } from "@/types/orders"

// Status badge configuration
const statusConfig: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  PENDING: { label: "Pending", variant: "outline" },
  READY_FOR_PICKUP: { label: "Ready for Pickup", variant: "default" },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", variant: "default" },
  COMPLETED: { label: "Completed", variant: "secondary" },
  DISPUTED: { label: "Disputed", variant: "destructive" },
}

export default function OrdersPage() {
  const [orderHistory, setOrderHistory] = useState<OrderHistoryResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const pageSize = 10

  const { logout } = useAuth()

  useEffect(() => {
    loadOrderHistory(currentPage)
  }, [currentPage])

  const loadOrderHistory = async (page: number) => {
    try {
      setIsLoading(true)
      setError("")

      console.log("Loading order history for page:", page)
      const data = await OrdersService.getOrderHistory(page, pageSize)
      console.log("Order history loaded:", data)

      setOrderHistory(data)
    } catch (err) {
      console.error("Failed to load order history:", err)
      setError(err instanceof Error ? err.message : "Failed to load order history")
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrice = (cents: number): string => {
    return `$${(cents / 100).toFixed(2)}`
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const renderPagination = () => {
    if (!orderHistory || orderHistory.totalPages <= 1) return null

    const { currentPage, totalPages } = orderHistory
    const pages = []

    // Previous button
    if (currentPage > 0) {
      pages.push(
        <PaginationItem key="prev">
          <PaginationPrevious
            href="#"
            onClick={(e) => {
              e.preventDefault()
              handlePageChange(currentPage - 1)
            }}
          />
        </PaginationItem>,
      )
    }

    // Page numbers
    for (let i = 0; i < totalPages; i++) {
      pages.push(
        <PaginationItem key={i}>
          <PaginationLink
            href="#"
            isActive={i === currentPage}
            onClick={(e) => {
              e.preventDefault()
              handlePageChange(i)
            }}
          >
            {i + 1}
          </PaginationLink>
        </PaginationItem>,
      )
    }

    // Next button
    if (currentPage < totalPages - 1) {
      pages.push(
        <PaginationItem key="next">
          <PaginationNext
            href="#"
            onClick={(e) => {
              e.preventDefault()
              handlePageChange(currentPage + 1)
            }}
          />
        </PaginationItem>,
      )
    }

    return (
      <Pagination className="mt-8">
        <PaginationContent>{pages}</PaginationContent>
      </Pagination>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
              <p className="text-gray-600">Track your orders and purchase history</p>
            </div>
            <Button variant="outline" onClick={logout} className="flex items-center bg-transparent">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm">
            <Link href="/profile" className="text-green-600 hover:text-green-700 flex items-center">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to Profile
            </Link>
            <span className="text-gray-500">|</span>
            <Link href="/products" className="text-green-600 hover:text-green-700">
              Continue Shopping
            </Link>
          </div>

          {/* Debug info in development */}
          {process.env.NODE_ENV === "development" && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-800">Debug Info:</h3>
              <p className="text-xs text-blue-700">
                Use Mock Data: {process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" ? "Yes" : "No"} | Current Page:{" "}
                {currentPage} | Loading: {isLoading ? "Yes" : "No"}
              </p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error}
                <div className="mt-4">
                  <Button onClick={() => loadOrderHistory(currentPage)} variant="outline" size="sm">
                    Try Again
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center space-x-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Loading your orders...</span>
              </div>
            </div>
          )}

          {/* Orders List */}
          {!isLoading && orderHistory && (
            <>
              {orderHistory.content.length === 0 ? (
                // Empty State
                <Card>
                  <CardContent className="text-center py-12">
                    <ShoppingBag className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">
                      You haven't placed any orders yet. Start shopping to see your order history here.
                    </p>
                    <Link href="/products">
                      <Button>
                        <Package className="mr-2 h-4 w-4" />
                        Start Shopping
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Orders Summary */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-medium text-gray-900">Order History</h2>
                      <div className="text-sm text-gray-500">
                        Showing {orderHistory.content.length} of {orderHistory.totalElements} orders
                      </div>
                    </div>
                  </div>

                  {/* Orders Table */}
                  <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Order ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Total
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {orderHistory.content.map((order) => (
                            <tr key={order.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <Package className="h-4 w-4 text-gray-400 mr-2" />
                                  <span className="text-sm font-medium text-gray-900">
                                    #{order.id.slice(-8).toUpperCase()}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                  <span className="text-sm text-gray-900">{formatDate(order.createdAt)}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <DollarSign className="h-4 w-4 text-gray-400 mr-1" />
                                  <span className="text-sm font-medium text-gray-900">
                                    {formatPrice(order.finalTotalCents)}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Badge variant={statusConfig[order.status].variant}>
                                  {statusConfig[order.status].label}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <Link href={`/orders/confirmation?orderId=${order.id}`}>
                                  <Button variant="outline" size="sm">
                                    <Eye className="mr-1 h-3 w-3" />
                                    View Details
                                  </Button>
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Pagination */}
                  {renderPagination()}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
