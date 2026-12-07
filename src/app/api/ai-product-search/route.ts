import { streamText, tool } from 'ai'
import { openai } from '@ai-sdk/openai'
import { z } from 'zod'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { product, category, region } = await req.json()

    if (!product) {
      return Response.json({ error: 'Product name is required' }, { status: 400 })
    }

    const result = await streamText({
      model: openai('gpt-4o-mini'),
      system: `You are a product research assistant specialized in finding Iranian and international sellers, prices, and export information for various products. 
      
      Your task: Given a product name, find:
      1. Current market prices (wholesale/retail)
      2. 3-5 reliable sellers with contact info
      3. Export-relevant information (FOB prices, minimum order, shipping terms)
      4. Product specifications if applicable
      
      Focus on Iranian market (Tehran, Mahallat, Kharizak, Salak, etc.) for flowers/plants, and major commercial hubs for other products.
      
      Return structured JSON only.`,
      prompt: `Find current prices and sellers for: "${product}"
      ${category ? `Category: ${category}` : ''}
      ${region ? `Target region: ${region}` : ''}
      
      Return JSON with this exact structure:
      {
        "product": "product name",
        "averagePrice": "price range or average",
        "currency": "USD or IRR",
        "priceType": "wholesale/retail/export",
        "sellers": [
          {
            "name": "seller name",
            "location": "city, country",
            "price": "their price",
            "minOrder": "minimum order quantity",
            "contact": "email/phone/website",
            "notes": "additional info"
          }
        ],
        "specifications": {},
        "exportInfo": {
          "fobPrice": "FOB price if available",
          "shippingTerms": "EXW/FOB/CIF",
          "leadTime": "production/delivery time",
          "packaging": "packaging details"
        },
        "marketTrend": "increasing/stable/decreasing",
        "lastUpdated": "ISO date",
        "sources": ["source1", "source2"]
      }`,
      temperature: 0.3,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('AI Product Search Error:', error)
    return Response.json({ error: 'Failed to search product' }, { status: 500 })
  }
}