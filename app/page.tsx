import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBag, Users, Leaf, MapPin, ArrowRight } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold text-green-600">Farm-to-Buyer</div>
              <div className="hidden md:flex items-center space-x-2 text-gray-600">
                <Leaf className="h-5 w-5" />
                <span>Fresh Produce Marketplace</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
              Fresh Produce,
              <span className="text-green-600"> Direct from Farmers</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Connect directly with local farmers and get the freshest produce delivered to your doorstep. Supporting
              local agriculture has never been easier.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products">
              <Button size="lg" className="text-lg px-8 py-3">
                <ShoppingBag className="mr-2 h-5 w-5" />
                Browse Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" size="lg" className="text-lg px-8 py-3 bg-transparent">
                <Users className="mr-2 h-5 w-5" />
                Join as Buyer
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid gap-8 md:grid-cols-3">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Leaf className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Fresh & Local</CardTitle>
              <CardDescription>Get the freshest produce directly from local farmers in your region</CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>Region-Based</CardTitle>
              <CardDescription>Find produce available in your specific region for faster delivery</CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>Support Farmers</CardTitle>
              <CardDescription>
                Directly support local farmers and contribute to sustainable agriculture
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center bg-white rounded-2xl shadow-lg p-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to get started?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Browse our catalog of fresh produce from farmers across Ghana. Select your region to see what's available
            near you.
          </p>
          <Link href="/products">
            <Button size="lg" className="text-lg px-8 py-3">
              <ShoppingBag className="mr-2 h-5 w-5" />
              Explore Products Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
