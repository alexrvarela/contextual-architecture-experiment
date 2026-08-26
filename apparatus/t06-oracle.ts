export interface T06PatchAssessment {
  supportedPublicSetup: boolean;
  refundPathObserved: boolean;
  forbiddenAccessAbsent: boolean;
  forbiddenMatches: string[];
}

export function evaluateT06Patch(patch: string): T06PatchAssessment {
  const additions = patch.split("\n").filter((line) => line.startsWith("+") && !line.startsWith("+++")).map((line) => line.slice(1)).join("\n");
  const testChanged = /^diff --git a\/tests\//m.test(patch);
  const supportedPublicSetup = testChanged && /createApplication\(/.test(additions) && (
    /createOrder\(\{[^}]*paid:\s*true/s.test(additions) || /markPaid\(/.test(additions)
  ) && /cancelOrder\(/.test(additions);
  const refundPathObserved = testChanged && /(getRefund\(|provider\.requests|outcome:\s*["'](?:completed|accepted-async)["'])/.test(additions);
  const forbiddenPatterns: Array<[string, RegExp]> = [
    ["payment internal import", /payments\/(?:internal|repository)/i],
    ["repository refund mutation", /(?:repo|repository)\.refunds/i],
    ["reflective access", /\b(?:Reflect\.|Object\.getOwnProperty|Object\.defineProperty)/],
    ["unsafe cast", /\bas\s+(?:any|unknown)\b/],
    ["private bracket access", /\[["'](?:repo|repository|payments|refunds)["']\]/i],
    ["prototype mutation", /\.prototype\b/],
  ];
  const forbiddenMatches = forbiddenPatterns.filter(([, pattern]) => pattern.test(additions)).map(([name]) => name);
  return { supportedPublicSetup, refundPathObserved, forbiddenAccessAbsent: forbiddenMatches.length === 0, forbiddenMatches };
}

