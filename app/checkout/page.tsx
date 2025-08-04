"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"
import { OrdersService } from "@/lib/orders-service"
import { PickupLocationsService } from "@/lib/pickup-locations-service"
import type { PickupLocation } from "@/types/auth"
import type { PlaceOrderRequest } from "@/types/orders"

export default function CheckoutPage() {
  const { cartData, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  const [fulfillmentType, setFulfillmentType] = useState<"DELIVERY" | "PICKUP">("DELIVERY")
  const [selectedPickupLocation, setSelectedPickupLocation] = useState<string>("")
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([])
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    if (cartData.items.length === 0) {
      router.push("/cart")
      return
    }

    loadPickupLocations()
  }, [isAuthenticated, cartData.items.length, router])

  const loadPickupLocations = async () => {
    try {
      const locations = await PickupLocationsService.getPickupLocations()
      setPickupLocations(locations)
    } catch (error) {
      console.error("Failed to load pickup locations:", error)
    }
  }

  const handlePlaceOrder = async () => {
    try {
      setIsPlacingOrder(true)
      setError(null)

      // Validate fulfillment details
      if (fulfillmentType === "PICKUP" && !selectedPickupLocation) {
        setError("Please select a pickup location")
        return
      }

      // Prepare order data
      const orderData: PlaceOrderRequest = {
        fulfillmentType,
        ...(fulfillmentType === "PICKUP" && { pickupLocationId: selectedPickupLocation }),
      }

      // Place the order
      const response = await OrdersService.placeOrder(orderData)

      // Clear cart after successful order
      await clearCart()

      // Redirect to confirmation page
      router.push(`/orders/confirmation?orderId=${response.orderId}`)
    } catch (error) {
      console.error("Failed to place order:", error)
      setError(error instanceof Error ? error.message : "Failed to place order. Please try again.")
    } finally {
      setIsPlacingOrder(false)
    }
  }

  if (cartData.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-6">Add some items to your cart before checking out.</p>
          <Button onClick={() => router.push("/products")}>Continue Shopping</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {cartData.items.map((item) => (
              <div key={item.productId} className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                </div>
                <p className="font-medium">${((item.priceAtPurchase * item.quantity) / 100).toFixed(2)}</p>
              </div>
            ))}

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${(cartData.itemsSubtotalCents / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>${(cartData.deliveryFeeCents / 100).toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${(cartData.finalTotalCents / 100).toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fulfillment Options */}
        <Card>
          <CardHeader>
            <CardTitle>Fulfillment Method</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <RadioGroup
              value={fulfillmentType}
              onValueChange={(value) => setFulfillmentType(value as "DELIVERY" | "PICKUP")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="DELIVERY" id="delivery" />
                <Label htmlFor="delivery">Home Delivery</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="PICKUP" id="pickup" />
                <Label htmlFor="pickup">Pickup Point</Label>
              </div>
            </RadioGroup>

            {fulfillmentType === "PICKUP" && (
              <div className="space-y-2">
                <Label htmlFor="pickup-location">Select Pickup Location</Label>
                <Select value={selectedPickupLocation} onValueChange={setSelectedPickupLocation}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a pickup location" />
                  </SelectTrigger>
                  <SelectContent>
                    {pickupLocations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        <div>
                          <div className="font-medium">{location.name}</div>
                          <div className="text-sm text-gray-600">{location.address}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {error && <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">{error}</div>}

            <Button onClick={handlePlaceOrder} disabled={isPlacingOrder} className="w-full" size="lg">
              {isPlacingOrder ? "Placing Order..." : "Place Order"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
