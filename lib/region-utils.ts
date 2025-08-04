import type { GhanaRegion } from "@/types/auth"

export function formatRegionName(region: GhanaRegion): string {
  return region
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ")
}

export function getRegionOptions(): Array<{ value: GhanaRegion; label: string }> {
  return [
    { value: "GREATER_ACCRA", label: "Greater Accra" },
    { value: "ASHANTI", label: "Ashanti" },
    { value: "WESTERN", label: "Western" },
    { value: "CENTRAL", label: "Central" },
    { value: "VOLTA", label: "Volta" },
    { value: "EASTERN", label: "Eastern" },
    { value: "NORTHERN", label: "Northern" },
    { value: "UPPER_EAST", label: "Upper East" },
    { value: "UPPER_WEST", label: "Upper West" },
    { value: "BRONG_AHAFO", label: "Brong Ahafo" },
    { value: "WESTERN_NORTH", label: "Western North" },
    { value: "AHAFO", label: "Ahafo" },
    { value: "BONO_EAST", label: "Bono East" },
    { value: "NORTH_EAST", label: "North East" },
    { value: "SAVANNAH", label: "Savannah" },
    { value: "OTI", label: "Oti" },
  ]
}
