import type { Component } from "vue"
import {
  Armchair,
  Car,
  CircleCheck,
  CircleDot,
  Coffee,
  CookingPot,
  Fish,
  Flame,
  Gamepad2,
  Mic,
  Mountain,
  Smile,
  Snowflake,
  Thermometer,
  Trees,
  Tv,
  Utensils,
  Volume2,
  Waves,
} from "@lucide/vue"

export interface FacilityDefinition {
  label: string
  icon: Component
  aliases: string[]
}

export interface ResolveFacilityOptions {
  /**
   * Jika true, tampilkan label standar yang rapi (mis. "Area Api Unggun").
   * Jika false, tampilkan teks asli dari data (sudah di-trim).
   */
  useNormalizedLabel?: boolean
}

export interface ResolvedFacility {
  raw: string
  normalized: string
  label: string
  icon: Component
  matched: boolean
}

/**
 * Menormalisasi nama fasilitas: trim, lowercase, dan rapikan spasi berlebih.
 */
export function normalizeFacilityName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ")
}

/**
 * Kunci ringkas tanpa spasi agar variasi seperti "PrivatePool" dan "Private Pool"
 * atau "SmartTV" dan "Smart TV" tetap cocok ke entri yang sama.
 */
function toFacilityKey(value: string): string {
  return normalizeFacilityName(value).replace(/\s+/g, "")
}

export const DEFAULT_FACILITY_ICON: Component = CircleCheck

/**
 * Daftar definisi fasilitas. Tambahkan entri atau alias baru di sini
 * jika ada fasilitas baru di database.
 */
export const FACILITY_DEFINITIONS: FacilityDefinition[] = [
  {
    label: "Smart TV",
    icon: Tv,
    aliases: ["smarttv", "smart tv", "tv"],
  },
  {
    label: "Karaoke Set",
    icon: Mic,
    aliases: ["karaoke", "karaoke set"],
  },
  {
    label: "Billiard",
    icon: CircleDot,
    aliases: ["billiard", "bilyar", "meja billiard"],
  },
  {
    label: "PlayStation 3",
    icon: Gamepad2,
    aliases: ["playstation 3", "playstation3", "ps3", "ps 3"],
  },
  {
    label: "Chill Space",
    icon: Armchair,
    aliases: ["chillspace", "chill space", "lounge"],
  },
  {
    label: "Coffee Space",
    icon: Coffee,
    aliases: ["coffe space", "coffee space", "coffespace", "coffeespace"],
  },
  {
    label: "Private Pool",
    icon: Waves,
    aliases: ["private pool", "privatepool", "kolam renang"],
  },
  {
    label: "BBQ Space",
    icon: Utensils,
    aliases: ["bbq space", "bbqspace", "area bbq", "areabbq", "bbq"],
  },
  {
    label: "Area Api Unggun",
    icon: Flame,
    aliases: ["area api unggun", "api unggun"],
  },
  {
    label: "Mini Garden",
    icon: Trees,
    aliases: ["mini garden", "minigarden", "taman"],
  },
  {
    label: "Playground",
    icon: Smile,
    aliases: ["playground", "taman bermain"],
  },
  {
    label: "Pemancingan",
    icon: Fish,
    aliases: ["pemancingan", "kolam pancing"],
  },
  {
    label: "View 3 Pegunungan",
    icon: Mountain,
    aliases: ["view 3 pegunungan", "view pegunungan", "pegunungan"],
  },
  {
    label: "Water Heater",
    icon: Thermometer,
    aliases: ["water heater", "waterheater", "air panas"],
  },
  {
    label: "AC",
    icon: Snowflake,
    aliases: ["ac", "air conditioner"],
  },
  {
    label: "Kitchen Set",
    icon: CookingPot,
    aliases: ["kitchen set", "kitchenset", "dapur"],
  },
  {
    label: "Parkiran Umum",
    icon: Car,
    aliases: ["parkiran umum", "parkiran", "parkir"],
  },
  {
    label: "Bebas Berisik 24 Jam",
    icon: Volume2,
    aliases: ["bebas berisik 24 jam", "bebas berisik"],
  },
]

const facilityLookup = new Map<string, FacilityDefinition>()
for (const definition of FACILITY_DEFINITIONS) {
  facilityLookup.set(toFacilityKey(definition.label), definition)
  for (const alias of definition.aliases) {
    facilityLookup.set(toFacilityKey(alias), definition)
  }
}

export function resolveFacility(
  raw: string,
  options: ResolveFacilityOptions = {},
): ResolvedFacility {
  const { useNormalizedLabel = true } = options
  const trimmed = raw.trim()
  const normalized = normalizeFacilityName(raw)
  const match = facilityLookup.get(toFacilityKey(raw))

  return {
    raw,
    normalized,
    label: match && useNormalizedLabel ? match.label : trimmed || raw,
    icon: match?.icon ?? DEFAULT_FACILITY_ICON,
    matched: Boolean(match),
  }
}
