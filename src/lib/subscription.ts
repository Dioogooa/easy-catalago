export const day = 86_400_000
export const zone = 'America/Sao_Paulo'
export const monthlyProPrice = 'R$ 34,90'
export const annualProPrice = 'R$ 349,90'

export function subscription(store: { firstPublishedAt: Date | null; paidUntil: Date | null }, now = Date.now()) {
  const trialEnd = store.firstPublishedAt && new Date(store.firstPublishedAt.getTime() + 30 * day)
  const paid = !!(trialEnd && store.paidUntil && store.paidUntil > trialEnd)
  const end = paid ? store.paidUntil : trialEnd
  const remaining = end ? Math.max(0, Math.ceil((end.getTime() - now) / day)) : 30
  return { end, paid, remaining, expired: remaining === 0 }
}
