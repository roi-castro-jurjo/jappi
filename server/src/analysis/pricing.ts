interface PricePerMillionTokens {
  input: number
  output: number
}

export const PRICES: Record<string, PricePerMillionTokens> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
}

export function estimateCostUsd(model: string, inputTokens: number, outputTokens: number): number | null {
  const price = PRICES[model]
  if (!price) return null
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000
}
