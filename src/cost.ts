export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface TokenRates {
  /** USD per one million input tokens. */
  inputPerMillion: number;
  /** USD per one million output tokens. */
  outputPerMillion: number;
}

function assertNonNegativeFinite(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number`);
  }
}

/** Estimate USD cost from token usage and per-million-token list prices. */
export function estimateTokenCost(usage: TokenUsage, rates: TokenRates): number {
  assertNonNegativeFinite(usage.inputTokens, "inputTokens");
  assertNonNegativeFinite(usage.outputTokens, "outputTokens");
  assertNonNegativeFinite(rates.inputPerMillion, "inputPerMillion");
  assertNonNegativeFinite(rates.outputPerMillion, "outputPerMillion");
  return (
    (usage.inputTokens * rates.inputPerMillion +
      usage.outputTokens * rates.outputPerMillion) /
    1_000_000
  );
}
