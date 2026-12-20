declare global {
  interface Window {
    fbq?: (...args: any[]) => void
  }
}

export const pixelEvent = (
  name: string,
  params: Record<string, any> = {},
  eventId?: string,
) => {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return

  if (eventId) {
    window.fbq('track', name, params, { eventID: eventId })
  } else {
    window.fbq('track', name, params)
  }
}