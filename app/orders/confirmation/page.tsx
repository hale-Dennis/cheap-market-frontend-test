"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import {
  Loader2,
  Package,
  ArrowLeft,
  LogOut,
  CheckCircle,
  Clock,
  Truck,
  MapPin,
  Calendar,
  DollarSign,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { OrdersService } from "@/lib/orders-service"
import type { OrderConfirmationResponse, OrderStatus } from "@/types/orders"

// Status configuration with icons and descriptions
const statusConfig: Record<
  OrderStatus,
  {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
    icon: React.ComponentType<{ className?: string }>
    description: string
  }
> = {
  PENDING: {
    label: "Pending",
    variant: "outline",
    icon: Clock,
    description: "Your order is being processed and will be prepared soon.",
  },
  READY_FOR_PICKUP: {
    label: "Ready for Pickup",
    variant: "default",
    icon: Package,
    description: "Your order is ready! Please visit the pickup location to collect it.",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    variant: "default",
    icon: Truck,
    description: "Your order is on its way and will be delivered soon.",
  },
  COMPLETED: {
    label: "Completed",
    variant: "secondary",
    icon: CheckCircle,
    description: "Your order has been successfully completed. Thank you for your purchase!",
  },
  DISPUTED: {
    label: "Disputed",
    variant: "destructive",
    icon: AlertCircle,
    description: "There's an issue with your order. Please contact customer support.",
  },
}

function AlertCircle({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  )
}

export default function OrderConfirmationPage() {
  const [order, setOrder] = useState<OrderConfirmationResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const { logout } = useAuth()
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")

  useEffect(() => {
    if (orderId) {
      loadOrderConfirmation(orderId)
    } else {
      setError("Order ID is required")
      setIsLoading(false)
    }
  }, [orderId])

  const loadOrderConfirmation = async (orderIdParam: string) => {
    try {
      setIsLoading(true)
      setError("")

      console.log("Loading order confirmation for:", orderIdParam)
      const orderData = await OrdersService.getOrderConfirmation(orderIdParam)
      console.log("Order confirmation loaded:", orderData)

      setOrder(orderData)
    } catch (err) {
      console.error("Failed to load order confirmation:", err)
      setError(err instanceof Error ? err.message : "Failed to load order details")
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
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading order details...</span>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <AlertDescription>
                {error || "Order not found"}
                <div className="mt-4 space-x-2">
                  <Link href="/orders">
                    <Button variant="outline" size="sm">
                      View All Orders
                    </Button>
                  </Link>
                  <Link href="/products">
                    <Button size="sm">Continue Shopping</Button>
                  </Link>
                </div>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    )
  }

  const statusInfo = statusConfig[order.status]
  const StatusIcon = statusInfo.icon

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order Confirmation</h1>
              <p className="text-gray-600">Order #{order.id.slice(-8).toUpperCase()}</p>
            </div>
            <Button variant="outline" onClick={logout} className="flex items-center bg-transparent">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm">
            <Link href="/orders" className="text-green-600 hover:text-green-700 flex items-center">
              <ArrowLeft className="mr-1 h-4 w-4" />
              All Orders
            </Link>
            <span className="text-gray-500">|</span>
            <Link href="/products" className="text-green-600 hover:text-green-700">
              Continue Shopping
            </Link>
          </div>

          {/* Order Status */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <StatusIcon className="h-8 w-8 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h2 className="text-xl font-semibold text-gray-900">Order Status</h2>
                    <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                  </div>
                  <p className="text-gray-600">{statusInfo.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  Order Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Order Date</p>
                    <p className="text-sm text-gray-600">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Fulfillment Method</p>
                    <p className="text-sm text-gray-600">
                      {order.fulfillmentType === "DELIVERY" ? "Home Delivery" : "Pickup Point"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="mr-2 h-5 w-5" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Items Subtotal</span>
                  <span className="text-sm font-medium">{formatPrice(order.itemsSubtotalCents)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">
                    {order.fulfillmentType === "DELIVERY" ? "Delivery Fee" : "Pickup Fee"}
                  </span>
                  <span className="text-sm font-medium">
                    {order.deliveryFeeCents > 0 ? formatPrice(order.deliveryFeeCents) : "Free"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-base font-medium text-gray-900">Total</span>
                  <span className="text-base font-bold text-gray-900">{formatPrice(order.finalTotalCents)}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-4 border-b border-gray-200 last:border-b-0"
                  >
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatPrice(item.priceAtPurchase * item.quantity)}
                      </p>
                      <p className="text-xs text-gray-500">{formatPrice(item.priceAtPurchase)} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.status === "PENDING" && (
                  <p className="text-sm text-gray-600">
                    We're preparing your order and will notify you once it's ready for{" "}
                    {order.fulfillmentType === "DELIVERY" ? "delivery" : "pickup"}.
                  </p>
                )}
                {order.status === "READY_FOR_PICKUP" && (
                  <p className="text-sm text-gray-600">
                    Your order is ready for pickup! Please visit the pickup location during business hours.
                  </p>
                )}
                {order.status === "OUT_FOR_DELIVERY" && (
                  <p className="text-sm text-gray-600">
                    Your order is on its way! You'll receive a notification when it's delivered.
                  </p>
                )}
                {order.status === "COMPLETED" && (
                  <p className="text-sm text-gray-600">
                    Thank you for your order! We hope you enjoyed your fresh produce.
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/orders">
                    <Button variant="outline">
                      <Package className="mr-2 h-4 w-4" />
                      View All Orders
                    </Button>
                  </Link>
                  <Link href="/products">
                    <Button>Continue Shopping</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
