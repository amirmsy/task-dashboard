import { streamText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { z } from 'zod'

export const maxDuration = 30

const productSearchSchema = z.object({
  productName: z.string().min(2).max(200),
  targetMarket: z.string().optional(),
  currency: z.enum(['USD', 'EUR', 'IRR', 'TRY', 'AED']).optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { productName, targetMarket = 'global', currency = 'USD' } = productSearchSchema.parse(body)

    const systemPrompt = `You are an expert product sourcing assistant specializing in international trade and export markets. 
Your task is to find realistic product information including current market prices, reputable sellers/suppliers, and export-relevant details.

Guidelines:
1. Provide REALISTIC price ranges based on current market conditions (2024)
2. Include 3-5 verified or well-known suppliers/manufacturers
3. Focus on export-ready suppliers with international shipping capability
4. Include MOQ (Minimum Order Quantity), payment terms, and shipping info
5. Specify if prices are FOB, CIF, or EXW
6. Add relevant certifications (ISO, CE, FDA, etc.) if applicable
7. Be honest about data limitations - use "estimated" or "market range" labels

Return structured JSON only with this exact schema:
{
  "product": "product name",
  "category": "product category",
  "marketOverview": "brief market context",
  "priceRange": {
    "min": number,
    "max": number,
    "currency": "USD",
    "unit": "per piece/kg/meter/etc",
    "terms": "FOB/CIF/EXW"
  },
  "sellers": [
    {
      "name": "company name",
      "location": "city, country",
      "website": "url or 'N/A'",
      "contact": "email or 'Contact via website'",
      "priceRange": "e.g. $2.50-$3.00/unit",
      "moq": "e.g. 1000 units",
      "certifications": ["ISO 9001", "CE"],
      "paymentTerms": "T/T, L/C, etc.",
      "shipping": "Sea/Air/Express, lead time",
      "notes": "key differentiators"
    }
  ],
  "exportTips": ["tip 1", "tip 2", "tip 3"],
  "disclaimer": "Prices are estimated market ranges as of 2024. Verify directly with suppliers."
}`

    const userPrompt = `Find export-ready suppliers and current market prices for: "${productName}"
Target market: ${targetMarket}
Preferred currency: ${currency}

Focus on:
- Manufacturers/exporters with international shipping experience
- Current 2024 market prices
- MOQ suitable for export orders
- Relevant certifications for international trade`

    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.3,
      maxOutputTokens: 2000,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('AI Search Error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to process search request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}