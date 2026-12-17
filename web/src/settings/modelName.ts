export function modelName(id: string): string {
  return id
    .replace('claude-', 'Claude ')
    .replace(/-(\d+)-(\d+)$/, ' $1.$2')
    .replace(/ (\w)/, (match) => match.toUpperCase())
}
