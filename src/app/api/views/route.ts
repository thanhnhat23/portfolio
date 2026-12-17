import { NextResponse } from "next/server"

export async function GET() {
  try {
    const res = await fetch("https://hits.sh/thanhnhat23.portfolio.svg", {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      cache: "no-store",
    })

    if (!res.ok) {
      throw new Error(`hits.sh responded with ${res.status}`)
    }

    const svgText = await res.text()
    const match = svgText.match(/hits:\s*([0-9,]+)/i)
    const count = match ? parseInt(match[1].replace(/,/g, ""), 10) : 1

    return NextResponse.json({
      count: count, // Exact real visit count from server
      success: true,
    })
  } catch (error) {
    return NextResponse.json({
      count: 1, // Fallback
      success: false,
    })
  }
}
