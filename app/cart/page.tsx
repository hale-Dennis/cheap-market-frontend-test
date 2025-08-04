"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, Plus, Minus, Trash2, Package, ArrowLeft, CreditCard, LogOut, Loader2 } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"

export default function CartPage() {
  const { items, totalItems, subtotalCents, updateQuantity, removeFromCart, isLoading } = useCart()
  const { logout } = useAuth()
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set())

  const formatPrice = (priceCents: number) => {
    return `GHS ${(priceCents / 100).toFixed(2)}`
  }

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > 99) return

    setUpdatingItems((prev) => new Set(prev).add(productId))
    try {
      await updateQuantity(productId, newQuantity)
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev)
        newSet.delete(productId)
        return newSet
      })
    }
  }

  const handleRemoveItem = async (productId: string) => {
    setUpdatingItems((prev) => new Set(prev).add(productId))
    try {
      await removeFromCart(productId)
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev)
        newSet.delete(productId)
        return newSet
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
              <p className="text-gray-600">Review your items and proceed to checkout</p>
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
            <Link href="/products" className="text-green-600 hover:text-green-700 flex items-center">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Continue Shopping
            </Link>
          </div>

          {items.length === 0 ? (
            /* Empty Cart */
            <Card>
              <CardContent className="text-center py-12">
                <ShoppingCart className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                  Looks like you haven't added any items to your cart yet. Start shopping to fill it up!
                </p>
                <Link href="/products">
                  <Button>
                    <Package className="mr-2 h-4 w-4" />
                    Browse Products
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            /* Cart with Items */
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      Cart Items
                      <Badge variant="secondary" className="ml-2">
                        {totalItems} {totalItems === 1 ? "item" : "items"}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {items.map((item, index) => {
                      const isUpdating = updatingItems.has(item.productId)
                      return (
                        <div key={item.productId}>
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <img
                                src={item.primaryImageUrl || "/placeholder.svg?height=80&width=80"}
                                alt={item.name}
                                className="w-20 h-20 rounded-md object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-lg font-medium text-gray-900">{item.name}</h4>
                              <p className="text-sm text-gray-500">{formatPrice(item.priceCentsAtAdd)} each</p>
                              <div className="flex items-center space-x-3 mt-3">
                                <div className="flex items-center space-x-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0 bg-transparent"
                                    onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                                    disabled={item.quantity <= 1 || isUpdating}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="text-sm font-medium w-12 text-center">
                                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : item.quantity}
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0 bg-transparent"
                                    onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                                    disabled={item.quantity >= 99 || isUpdating}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 bg-transparent"
                                  onClick={() => handleRemoveItem(item.productId)}
                                  disabled={isUpdating}
                                >
                                  <Trash2 className="mr-1 h-3 w-3" />
                                  Remove
                                </Button>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-medium text-gray-900">
                                {formatPrice(item.priceCentsAtAdd * item.quantity)}
                              </div>
                              <div className="text-sm text-gray-500">
                                {item.quantity} × {formatPrice(item.priceCentsAtAdd)}
                              </div>
                            </div>
                          </div>
                          {index < items.length - 1 && <Separator className="mt-6" />}
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal ({totalItems} items)</span>
                        <span>{formatPrice(subtotalCents)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Shipping</span>
                        <span>Calculated at checkout</span>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>{formatPrice(subtotalCents)}</span>
                    </div>

                    <Link href="/checkout">
                      <Button className="w-full" size="lg" disabled={isLoading}>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Proceed to Checkout
                      </Button>
                    </Link>

                    <div className="text-center">
                      <Link href="/products">
                        <Button variant="outline" className="w-full bg-transparent">
                          Continue Shopping
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                {/* Cart Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Shopping Information</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Fresh produce directly from local farmers</li>
                    <li>• Free pickup at selected locations</li>
                    <li>• Home delivery available with small fee</li>
                    <li>• Secure checkout and payment processing</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
