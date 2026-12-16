const KEY = 'hm:last-vehicle'

// vehicles are identified by VIN
export function lastVehicleId(): string | null {
  try {
    const value = localStorage.getItem(KEY)
    return value && /^[A-Z0-9]{11,17}$/i.test(value) ? value : null
  } catch {
    return null
  }
}

export function rememberVehicle(id: string) {
  try {
    localStorage.setItem(KEY, id)
  } catch {
    // storage can be unavailable (private mode); the nav falls back to the newest vehicle
  }
}
