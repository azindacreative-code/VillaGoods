import type { DayType, SpecialPrice, Villa } from "./AdminService/AdminDashboard"

export type PriceSource = "NORMAL" | "SPECIAL"

export interface NightRate {
  date: string
  dayType: DayType
  price: number
  source: PriceSource
  special: SpecialPrice | null
}

export interface PriceBreakdownRow {
  key: string
  label: string
  count: number
  price: number
  source: PriceSource
  dates: string[]
}

export const dayTypeLabels: Record<DayType, string> = {
  WEEKDAY: "Minggu–Kamis",
  FRIDAY: "Jumat",
  SATURDAY: "Sabtu",
}

export function dateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function dayTypeForDateKey(key: string): DayType {
  const weekday = dateFromKey(key).getDay()
  if (weekday === 6) return "SATURDAY"
  if (weekday === 5) return "FRIDAY"
  return "WEEKDAY"
}

export function formatShortDate(key: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dateFromKey(key))
}

// Label harga ringkas untuk sel kalender, mis. 1.600.000 -> "1,6jt", 999.000 -> "999rb".
export function formatCompactPrice(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return ""
  if (value >= 1_000_000) {
    const millions = value / 1_000_000
    const text = Number.isInteger(millions) ? String(millions) : millions.toFixed(1).replace(".", ",")
    return `${text}jt`
  }
  return `${Math.round(value / 1000)}rb`
}

export function normalPriceForDate(villa: Villa | null, key: string): number {
  if (!villa) return 0
  const dayType = dayTypeForDateKey(key)
  return villa.prices.find((price) => price.dayType === dayType)?.price ?? 0
}

export function buildSpecialPriceMap(specialPrices: SpecialPrice[]): Map<string, SpecialPrice> {
  const map = new Map<string, SpecialPrice>()
  for (const specialPrice of specialPrices) {
    map.set(specialPrice.date.slice(0, 10), specialPrice)
  }
  return map
}

export function rateForDate(
  villa: Villa | null,
  key: string,
  specialPriceMap: Map<string, SpecialPrice>,
): NightRate {
  const dayType = dayTypeForDateKey(key)
  const special = specialPriceMap.get(key) ?? null

  return {
    date: key,
    dayType,
    price: special ? special.price : normalPriceForDate(villa, key),
    source: special ? "SPECIAL" : "NORMAL",
    special,
  }
}

export function eachNight(checkIn: string, checkOut: string): string[] {
  if (!checkIn || !checkOut || checkOut <= checkIn) return []

  const dates: string[] = []
  const current = dateFromKey(checkIn)
  const end = dateFromKey(checkOut)

  while (current < end) {
    dates.push(dateKey(current))
    current.setDate(current.getDate() + 1)
  }

  return dates
}

export function buildPriceBreakdown(
  villa: Villa | null,
  checkIn: string,
  checkOut: string,
  specialPriceMap: Map<string, SpecialPrice>,
): PriceBreakdownRow[] {
  const rows = new Map<string, PriceBreakdownRow>()

  for (const key of eachNight(checkIn, checkOut)) {
    const rate = rateForDate(villa, key, specialPriceMap)
    const rowKey = rate.source === "SPECIAL" ? `special:${key}` : `normal:${rate.dayType}`
    const existing = rows.get(rowKey)

    if (existing) {
      existing.count += 1
      existing.dates.push(key)
      continue
    }

    rows.set(rowKey, {
      key: rowKey,
      label: rate.source === "SPECIAL"
        ? `Harga khusus ${formatShortDate(key)}${rate.special?.label ? ` · ${rate.special.label}` : ""}`
        : dayTypeLabels[rate.dayType],
      count: 1,
      price: rate.price,
      source: rate.source,
      dates: [key],
    })
  }

  // Harga khusus tampil lebih dulu agar mudah terlihat saat menghitung.
  return Array.from(rows.values()).sort((first, second) => {
    if (first.source === second.source) return 0
    return first.source === "SPECIAL" ? -1 : 1
  })
}

export function totalFromBreakdown(rows: PriceBreakdownRow[]): number {
  return rows.reduce((total, row) => total + row.count * row.price, 0)
}
