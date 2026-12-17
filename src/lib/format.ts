export function formatNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`
}

export function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1)
}
