"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { CartService } from "@/lib/cart-service"
import type { CartData } from "@/types/auth"

interface CartContextType {
  cartData: CartData
  isLoading: boolean
  addToCart: (productId: string, quantity: number) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  removeFromCart: (productId: string) => Promise<void>
  clearCart: () => Promise<void>
  refreshCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartData, setCartData] = useState<CartData>({
    items: [],
    itemsSubtotalCents: 0,
    deliveryFeeCents: 0,
    finalTotalCents: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadCart()
  }, [])

  const loadCart = async () => {
    try {
      setIsLoading(true)
      const data = await CartService.getCart()
      setCartData(data)
    } catch (error) {
      console.error("Failed to load cart:", error)
      // Set empty cart on error
      setCartData({
        items: [],
        itemsSubtotalCents: 0,
        deliveryFeeCents: 0,
        finalTotalCents: 0,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const addToCart = async (productId: string, quantity: number) => {
    try {
      await CartService.addToCart(productId, quantity)
      await loadCart() // Refresh cart data
    } catch (error) {
      console.error("Failed to add to cart:", error)
      throw error
    }
  }

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      await CartService.updateQuantity(productId, quantity)
      await loadCart() // Refresh cart data
    } catch (error) {
      console.error("Failed to update quantity:", error)
      throw error
    }
  }

  const removeFromCart = async (productId: string) => {
    try {
      await CartService.removeFromCart(productId)
      await loadCart() // Refresh cart data
    } catch (error) {
      console.error("Failed to remove from cart:", error)
      throw error
    }
  }

  const clearCart = async () => {
    try {
      await CartService.clearCart()
      setCartData({
        items: [],
        itemsSubtotalCents: 0,
        deliveryFeeCents: 0,
        finalTotalCents: 0,
      })
    } catch (error) {
      console.error("Failed to clear cart:", error)
      throw error
    }
  }

  const refreshCart = async () => {
    await loadCart()
  }

  const value: CartContextType = {
    cartData,
    isLoading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextType {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
