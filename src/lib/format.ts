// 價格格式化: 以「萬」為單位顯示 (台灣習慣)
export function formatPrice(value: string | number | bigint): string {
  const n = typeof value === "bigint" ? Number(value) : Number(value)
  if (!Number.isFinite(n)) return "-"

  if (n >= 100_000_000) {
    const yi = n / 100_000_000
    return `${trim(yi)} 億`
  }
  if (n >= 10_000) {
    const wan = n / 10_000
    return `${trim(wan)} 萬`
  }
  return new Intl.NumberFormat("zh-TW").format(n)
}

function trim(n: number): string {
  return n.toFixed(n % 1 === 0 ? 0 : 1)
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ")
}
