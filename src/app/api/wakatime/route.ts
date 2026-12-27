import portfolio from "@/data/portfolio.json"

type Language = { name: string; text: string; percent: number }

export async function GET() {
  const response = await fetch(
    `https://wakatime.com/api/v1/users/${portfolio.github.username}/stats`,
    { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) }
  ).catch(() => null)
  const stats = response?.ok ? await response.json().catch(() => null) : null
  const data = stats?.data
  if (!data?.human_readable_total || !Array.isArray(data.languages) || !data.languages.length) {
    return Response.json(null, { status: 503 })
  }

  return Response.json({
    total: data.human_readable_total,
    range: data.range.replaceAll("_", " "),
    languages: data.languages.slice(0, 6).map(({ name, text, percent }: Language) => ({
      name, text, percent,
    })),
  })
}
