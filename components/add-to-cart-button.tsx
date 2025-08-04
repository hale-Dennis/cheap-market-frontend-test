"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ShoppingCart, Plus, Minus, Check, LogIn } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface AddToCartButtonProps {
  productId: string
  productName: string
  priceCents: number
  unit: string
  imageUrl?: string
  disabled?: boolean
}

export function AddToCartButton({
  productId,
  productName,
  priceCents,
  unit,
  imageUrl,
  disabled = false,
}: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [justAdded, setJustAdded] = useState(false)

  const { addToCart } = useCart()
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()

  const handleAddToCart = async () => {
    if (quantity <= 0) return

    setIsAdding(true)

    try {
      await addToCart(productId, quantity)

      setJustAdded(true)

      toast({
        title: "Added to cart!",
        description: `${quantity} ${unit} of ${productName} added to your cart.`,
      })

      // Reset the "just added" state after 2 seconds
      setTimeout(() => setJustAdded(false), 2000)
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add item to cart. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsAdding(false)
    }
  }

  const incrementQuantity = () => {
    setQuantity((prev) => Math.min(99, prev + 1))
  }

  const decrementQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1))
  }

  const handleQuantityChange = (value: string) => {
    const num = Number.parseInt(value) || 1
    setQuantity(Math.max(1, Math.min(99, num)))
  }

  // Show sign in prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="space-y-4">
        <div className="text-center p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <ShoppingCart className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Sign in to add to cart</h3>
          <p className="text-gray-600 mb-4">You need to be signed in to add items to your cart.</p>
          <Link href="/login">
            <Button className="w-full">
              <LogIn className="mr-2 h-4 w-4" />
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Quantity Selector */}
      <div className="flex items-center space-x-3">
        <span className="text-sm font-medium text-gray-700">Quantity:</span>
        <div className="flex items-center border rounded-md">
          <Button
            variant="ghost"
            size="sm"
            onClick={decrementQuantity}
            disabled={quantity <= 1 || disabled || isAdding}
            className="h-8 w-8 p-0"
          >
            <Minus className="h-3 w-3" />
          </Button>
          <Input
            type="number"
            min="1"
            max="99"
            value={quantity}
            onChange={(e) => handleQuantityChange(e.target.value)}
            disabled={disabled || isAdding}
            className="w-16 h-8 text-center border-0 focus-visible:ring-0"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={incrementQuantity}
            disabled={quantity >= 99 || disabled || isAdding}
            className="h-8 w-8 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        <span className="text-sm text-gray-500">{unit}</span>
      </div>

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        disabled={disabled || isAdding || quantity <= 0}
        className="w-full h-12 text-lg font-semibold"
        size="lg"
      >
        {isAdding ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
            Adding to Cart...
          </>
        ) : justAdded ? (
          <>
            <Check className="mr-2 h-5 w-5" />
            Added to Cart!
          </>
        ) : (
          <>
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
          </>
        )}
      </Button>

      {/* Total Price Display */}
      <div className="text-center text-sm text-gray-600">
        Total: <span className="font-semibold">GHS {((priceCents * quantity) / 100).toFixed(2)}</span>
      </div>
    </div>
  )
}
