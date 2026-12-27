import portfolio from "@/data/portfolio.json"

type Entry = { name: string; text: string; percent: number }
type Language = Entry & { total_seconds: number }

// Keep the portfolio focused on development work. Preserve all other time in one row.
const featuredLanguages = new Set([
  "TypeScript", "JavaScript", "HTML", "CSS", "SCSS", "Vue", "Svelte",
  "C", "C++", "C#", "Java", "Kotlin", "Python", "Rust", "Go", "PHP", "SQL",
  "Bash", "PowerShell", "GDScript", "GDScript3", "GLSL", "Lua", "Dart", "Swift",
  "Ruby", "Objective-C", "Groovy", "Prolog", "Scala", "Solidity",
])

function summarizeLanguages(items: Language[]) {
  const visible: Language[] = []
  let seconds = 0
  let percent = 0
  for (const item of items) {
    if (item.total_seconds < 10 * 60 || !featuredLanguages.has(item.name)) {
      seconds += item.total_seconds
      percent += item.percent
    } else {
      visible.push(item)
    }
  }

  const result = entries(visible)
  if (seconds > 0) {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor(seconds / 60) % 60
    const text = hours ? `${hours} hrs ${minutes} mins` : `${minutes} mins`
    result.push({ name: "Other", text, percent: Number(percent.toFixed(2)) })
  }
  return result
}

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
    languages: summarizeLanguages(data.languages),
    editors: entries(data.editors),
    activities: entries(data.categories),
  })
}
