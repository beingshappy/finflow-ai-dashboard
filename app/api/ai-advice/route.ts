import { NextResponse } from "next/server"
import { generateText } from "ai"

export const dynamic = "force-static" // Next.js friendly, no edge runtime

export async function POST(req: Request) {
  try {
    const { transactions, month } = await req.json()

    const prompt = [
      "You are an expert personal finance coach. Analyze the user's transactions and provide 4-6 concise, actionable suggestions.",
      "Prefer Indian Rupee context where relevant. Keep it friendly and practical.",
      month ? `Focus on month: ${month}.` : "Consider overall patterns across months.",
      "Transactions JSON:",
      JSON.stringify(transactions ?? []).slice(0, 100000),
      "Return plain sentences without markdown, bullets, or emojis.",
    ].join("\n")

    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt,
      maxTokens: 400,
    })

    return NextResponse.json({ advice: text?.trim() || "" })
  } catch (e) {
    return NextResponse.json({ advice: "" }, { status: 200 })
  }
}
