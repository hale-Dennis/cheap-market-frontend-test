import type { PickupLocationResponse, GhanaRegion } from "@/types/auth"

// Mock pickup locations data for development
const mockPickupLocations: Record<GhanaRegion, PickupLocationResponse[]> = {
  GREATER_ACCRA: [
    {
      id: "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
      name: "Accra Mall Pickup Point",
      address: {
        street: "Tetteh Quarshie Interchange",
        town: "East Legon, Accra",
        gpsAddress: "GA-184-5028",
      },
      region: "GREATER_ACCRA",
      operatingHours: "Mon-Sat 9:00 AM - 7:00 PM",
    },
    {
      id: "b2c3d4e5-f6g7-8901-h2i3-j4k5l6m7n8o9",
      name: "Tema Community 1 Market",
      address: {
        street: "Community 1 Market Square",
        town: "Tema",
        gpsAddress: "GT-056-7834",
      },
      region: "GREATER_ACCRA",
      operatingHours: "Mon-Fri 8:00 AM - 6:00 PM",
    },
  ],
  ASHANTI: [
    {
      id: "c3d4e5f6-g7h8-9012-i3j4-k5l6m7n8o9p0",
      name: "Kejetia Market Pickup Point",
      address: {
        street: "Central Market",
        town: "Kejetia, Kumasi",
        gpsAddress: "AK-002-0002",
      },
      region: "ASHANTI",
      operatingHours: "Mon-Fri 10:00 AM - 4:00 PM",
    },
    {
      id: "d4e5f6g7-h8i9-0123-j4k5-l6m7n8o9p0q1",
      name: "KNUST Campus Pickup",
      address: {
        street: "University Post Office",
        town: "KNUST, Kumasi",
        gpsAddress: "AK-345-2891",
      },
      region: "ASHANTI",
      operatingHours: "Mon-Fri 9:00 AM - 5:00 PM",
    },
  ],
  WESTERN: [
    {
      id: "e5f6g7h8-i9j0-1234-k5l6-m7n8o9p0q1r2",
      name: "Takoradi Market Circle",
      address: {
        street: "Market Circle",
        town: "Takoradi",
        gpsAddress: "WT-002-3456",
      },
      region: "WESTERN",
      operatingHours: "Mon-Sat 8:00 AM - 6:00 PM",
    },
  ],
  CENTRAL: [
    {
      id: "f6g7h8i9-j0k1-2345-l6m7-n8o9p0q1r2s3",
      name: "Cape Coast Castle Area",
      address: {
        street: "Commercial Street",
        town: "Cape Coast",
        gpsAddress: "CC-123-4567",
      },
      region: "CENTRAL",
      operatingHours: "Mon-Fri 9:00 AM - 5:00 PM",
    },
  ],
  VOLTA: [],
  EASTERN: [],
  NORTHERN: [],
  UPPER_EAST: [],
  UPPER_WEST: [],
  BRONG_AHAFO: [],
  WESTERN_NORTH: [],
  AHAFO: [],
  BONO_EAST: [],
  NORTH_EAST: [],
  SAVANNAH: [],
  OTI: [],
}

export class PickupLocationsService {
  static async getPickupLocations(
    region: GhanaRegion,
    apiCall: (endpoint: string, options?: RequestInit) => Promise<Response>,
  ): Promise<PickupLocationResponse[]> {
    // Check if we should use mock data
    const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true"
    console.log("GetPickupLocations - Use Mock Data:", useMockData)
    console.log("GetPickupLocations - Region:", region)

    if (useMockData) {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800))
      const locations = mockPickupLocations[region] || []
      console.log("Returning mock pickup locations:", locations)
      return locations
    }

    const response = await apiCall(`/pickup-locations?region=${region}`)

    if (!response.ok) {
      throw new Error("Failed to fetch pickup locations")
    }

    const data = await response.json()
    return data.data // Unwrap from ApiResponse wrapper
  }
}
