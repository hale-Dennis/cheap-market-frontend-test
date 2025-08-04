import { Loader2 } from "lucide-react"

export default function OrderConfirmationLoading() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="flex items-center space-x-2">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>Loading order confirmation...</span>
      </div>
    </div>
  )
}
