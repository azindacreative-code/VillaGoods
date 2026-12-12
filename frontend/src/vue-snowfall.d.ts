declare module 'vue-snowfall' {
  export interface SnowfallOptions {
    container?: HTMLElement | string
    interval?: number
    minSpeed?: number
    maxSpeed?: number
    minSize?: number
    maxSize?: number
    color?: string
    zIndex?: number
    maxFlakes?: number | null
    chaos?: number
  }

  export function useSnowfall(options?: SnowfallOptions): {
    startSnowflakes: () => void
    stopSnowflakes: () => void
  }
}
