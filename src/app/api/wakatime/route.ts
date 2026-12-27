import portfolio from "@/data/portfolio.json"

type Entry = { name: string; text: string; percent: number }

function entries(items: Entry[] | null) {
  return Array.isArray(items) ? items.map(({ name, text, percent }) => ({ name, text, percent })) : []
}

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
    total: data.human_readable_total_including_other_language ?? data.human_readable_total,
    range: data.range.replaceAll("_", " "),
    languages: entries(data.languages),
    editors: entries(data.editors),
    activities: entries(data.categories),
  })
}
