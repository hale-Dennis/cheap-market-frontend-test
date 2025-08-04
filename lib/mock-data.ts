import type { FarmerResponse, PaginatedResponse } from "@/types/auth"

// Mock farmers data for development
export const mockFarmers: FarmerResponse[] = [
  {
    id: "aa6d26fb-b131-4292-9d9f-3338ef9aae9b",
    fullName: "Kofi Anan",
    email: "kofi.anan@example.com",
    phoneNumber: "0244112233",
    region: "ASHANTI",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-28T14:30:00.123Z",
  },
  {
    id: "bb7e37gc-c242-5393-ae0g-4449fg0bbf0c",
    fullName: "Ama Serwaa",
    email: "ama.serwaa@example.com",
    phoneNumber: "0201445566",
    region: "GREATER_ACCRA",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-27T10:15:00.456Z",
  },
  {
    id: "cc8f48hd-d353-6404-bf1h-5550gh1cc1d",
    fullName: "Kwame Asante",
    email: "kwame.asante@example.com",
    phoneNumber: "0277889900",
    region: "WESTERN",
    accountStatus: "SUSPENDED",
    createdAt: "2025-07-26T16:45:00.789Z",
  },
  {
    id: "dd9g59ie-e464-7515-cg2i-6661hi2dd2e",
    fullName: "Akosua Mensah",
    email: "akosua.mensah@example.com",
    phoneNumber: "0244556677",
    region: "CENTRAL",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-25T09:20:00.012Z",
  },
  {
    id: "ee0h60jf-f575-8626-dh3j-7772ij3ee3f",
    fullName: "Yaw Boateng",
    email: "yaw.boateng@example.com",
    phoneNumber: "0201778899",
    region: "EASTERN",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-24T13:10:00.345Z",
  },
  {
    id: "ff1i71kg-g686-9737-ei4k-8883jk4ff4g",
    fullName: "Efua Adjei",
    email: "efua.adjei@example.com",
    phoneNumber: "0244998877",
    region: "VOLTA",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-23T11:30:00.678Z",
  },
  {
    id: "gg2j82lh-h797-0848-fj5l-9994kl5gg5h",
    fullName: "Kojo Osei",
    email: "kojo.osei@example.com",
    phoneNumber: "0201334455",
    region: "NORTHERN",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-22T08:45:00.901Z",
  },
  {
    id: "hh3k93mi-i808-1959-gk6m-0005lm6hh6i",
    fullName: "Adwoa Frimpong",
    email: "adwoa.frimpong@example.com",
    phoneNumber: "0277665544",
    region: "UPPER_EAST",
    accountStatus: "SUSPENDED",
    createdAt: "2025-07-21T15:20:00.234Z",
  },
  {
    id: "ii4l04nj-j919-2060-hl7n-1116mn7ii7j",
    fullName: "Kwaku Owusu",
    email: "kwaku.owusu@example.com",
    phoneNumber: "0244123456",
    region: "UPPER_WEST",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-20T12:15:00.567Z",
  },
  {
    id: "jj5m15ok-k020-3171-im8o-2227no8jj8k",
    fullName: "Abena Darko",
    email: "abena.darko@example.com",
    phoneNumber: "0201987654",
    region: "BRONG_AHAFO",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-19T09:30:00.890Z",
  },
  {
    id: "kk6n26pl-l131-4282-jn9p-3338op9kk9l",
    fullName: "Fiifi Ansah",
    email: "fiifi.ansah@example.com",
    phoneNumber: "0277456789",
    region: "WESTERN_NORTH",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-18T14:45:00.123Z",
  },
  {
    id: "ll7o37qm-m242-5393-ko0q-4449pq0ll0m",
    fullName: "Akua Gyamfi",
    email: "akua.gyamfi@example.com",
    phoneNumber: "0244789012",
    region: "AHAFO",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-17T10:20:00.456Z",
  },
  {
    id: "mm8p48rn-n353-6404-lp1r-5550qr1mm1n",
    fullName: "Kwesi Appiah",
    email: "kwesi.appiah@example.com",
    phoneNumber: "0201345678",
    region: "BONO_EAST",
    accountStatus: "SUSPENDED",
    createdAt: "2025-07-16T16:10:00.789Z",
  },
  {
    id: "nn9q59so-o464-7515-mq2s-6661rs2nn2o",
    fullName: "Esi Bonsu",
    email: "esi.bonsu@example.com",
    phoneNumber: "0277890123",
    region: "NORTH_EAST",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-15T13:25:00.012Z",
  },
  {
    id: "oo0r60tp-p575-8626-nr3t-7772st3oo3p",
    fullName: "Kofi Baah",
    email: "kofi.baah@example.com",
    phoneNumber: "0244567890",
    region: "SAVANNAH",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-14T11:40:00.345Z",
  },
  {
    id: "pp1s71uq-q686-9737-os4u-8883tu4pp4q",
    fullName: "Ama Okyere",
    email: "ama.okyere@example.com",
    phoneNumber: "0201678901",
    region: "OTI",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-13T08:55:00.678Z",
  },
  {
    id: "qq2t82vr-r797-0848-pt5v-9994uv5qq5r",
    fullName: "Yaw Asiedu",
    email: "yaw.asiedu@example.com",
    phoneNumber: "0277012345",
    region: "ASHANTI",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-12T15:30:00.901Z",
  },
  {
    id: "rr3u93ws-s808-1959-qu6w-0005vw6rr6s",
    fullName: "Adwoa Nkrumah",
    email: "adwoa.nkrumah@example.com",
    phoneNumber: "0244234567",
    region: "GREATER_ACCRA",
    accountStatus: "SUSPENDED",
    createdAt: "2025-07-11T12:45:00.234Z",
  },
  {
    id: "ss4v04xt-t919-2060-rv7x-1116wx7ss7t",
    fullName: "Kwame Danso",
    email: "kwame.danso@example.com",
    phoneNumber: "0201345679",
    region: "WESTERN",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-10T09:15:00.567Z",
  },
  {
    id: "tt5w15yu-u020-3171-sw8y-2227xy8tt8u",
    fullName: "Akosua Ampong",
    email: "akosua.ampong@example.com",
    phoneNumber: "0277456780",
    region: "CENTRAL",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-09T14:20:00.890Z",
  },
  {
    id: "uu6x26zv-v131-4282-tx9z-3338yz9uu9v",
    fullName: "Kojo Mensah",
    email: "kojo.mensah@example.com",
    phoneNumber: "0244567891",
    region: "EASTERN",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-08T11:35:00.123Z",
  },
  {
    id: "vv7y37aw-w242-5393-uy0a-4449za0vv0w",
    fullName: "Efua Asante",
    email: "efua.asante@example.com",
    phoneNumber: "0201678902",
    region: "VOLTA",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-07T16:50:00.456Z",
  },
  {
    id: "ww8z48bx-x353-6404-vz1b-5550ab1ww1x",
    fullName: "Yaw Okyere",
    email: "yaw.okyere@example.com",
    phoneNumber: "0277789013",
    region: "NORTHERN",
    accountStatus: "SUSPENDED",
    createdAt: "2025-07-06T13:05:00.789Z",
  },
  {
    id: "xx9a59cy-y464-7515-wa2c-6661bc2xx2y",
    fullName: "Adwoa Boateng",
    email: "adwoa.boateng@example.com",
    phoneNumber: "0244890124",
    region: "UPPER_EAST",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-05T10:20:00.012Z",
  },
  {
    id: "yy0b60dz-z575-8626-xb3d-7772cd3yy3z",
    fullName: "Kwaku Frimpong",
    email: "kwaku.frimpong@example.com",
    phoneNumber: "0201012346",
    region: "UPPER_WEST",
    accountStatus: "ACTIVE",
    createdAt: "2025-07-04T07:35:00.345Z",
  },
]

export function createMockPaginatedResponse(page = 0, size = 20): PaginatedResponse<FarmerResponse> {
  console.log("Creating mock paginated response with:", { page, size, totalFarmers: mockFarmers.length })

  const startIndex = page * size
  const endIndex = Math.min(startIndex + size, mockFarmers.length)
  const content = mockFarmers.slice(startIndex, endIndex)

  const result = {
    content,
    currentPage: page,
    totalPages: Math.ceil(mockFarmers.length / size),
    totalElements: mockFarmers.length,
    size,
  }

  console.log("Mock paginated response result:", result)
  return result
}

// Test function to verify mock data
export function testMockData() {
  console.log("Testing mock data...")
  console.log("Total mock farmers:", mockFarmers.length)
  console.log("First farmer:", mockFarmers[0])

  const testPage = createMockPaginatedResponse(0, 5)
  console.log("Test pagination (page 0, size 5):", testPage)
}

// Call test function immediately to verify
if (typeof window !== "undefined") {
  testMockData()
}
