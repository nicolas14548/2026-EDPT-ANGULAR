export function tituloPaso(p: string): string {
  const i = p.indexOf(':')
  return i > 0 ? p.substring(0, i) : 'Paso'
}

export function textoPaso(p: string): string {
  const i = p.indexOf(':')
  return i > 0 ? p.substring(i + 1).trim() : p
}
