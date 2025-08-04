"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ProductCardResponse } from "@/types/auth"

interface ProductCardProps {
  product: ProductCardResponse
}

export function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (priceCents: number) => {
    return `GHS ${(priceCents / 100).toFixed(2)}`
  }

  return (
    <Link href={`/products/${product.id}`}>
      <Card className="group cursor-pointer hover:shadow-lg transition-shadow duration-200">
        <CardContent className="p-0">
          <div className="aspect-square relative overflow-hidden rounded-t-lg">
            <img
              src={product.primaryImageUrl || "/placeholder.svg?height=300&width=300"}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          </div>
          <div className="p-4 space-y-2">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">{product.name}</h3>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-2xl font-bold text-green-600">{formatPrice(product.priceCents)}</p>
                <Badge variant="secondary" className="text-xs">
                  {product.unit}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
