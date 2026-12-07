'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Search, DollarSign, Truck, Building2, CheckCircle, ExternalLink, Sparkles, ArrowRight, Globe, Package } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Seller {
  name: string
  location: string
  website: string
  contact: string
  priceRange: string
  moq: string
  certifications: string[]
  paymentTerms: string
  shipping: string
  notes: string
}

interface SearchResult {
  product: string
  category: string
  marketOverview: string
  priceRange: {
    min: number
    max: number
    currency: string
    unit: string
    terms: string
  }
  sellers: Seller[]
  exportTips: string[]
  disclaimer: string
}

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [targetMarket, setTargetMarket] = useState('global')
  const [currency, setCurrency] = useState('USD')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<SearchResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName: query, targetMarket, currency }),
      })

      if (!response.ok) throw new Error('Search failed')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          fullText += decoder.decode(value, { stream: true })
        }
      }

      // Parse the streamed response
      const lines = fullText.split('\n')
      let jsonStr = ''
      for (const line of lines) {
        if (line.startsWith('0:"') || line.startsWith('d:')) {
          try {
            const parsed = JSON.parse(line.slice(2))
            if (typeof parsed === 'string') jsonStr += parsed
          } catch {}
        }
      }

      // Try to extract JSON from the response
      const jsonMatch = fullText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        setResult(parsed)
      } else {
        throw new Error('Invalid response format')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrice = (min: number, max: number, currency: string, unit: string, terms: string) => {
    const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2 })
    return `${formatter.format(min)} - ${formatter.format(max)} ${unit} (${terms})`
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/10">
                  <Sparkles className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                    جستجوی هوشمند کالا
                  </h1>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    پیدا کردن قیمت، فروشنده و جزئیات صادراتی با هوش مصنوعی
                  </p>
                </div>
              </div>
            </div>
            <a href="/" className="text-sm text-primary hover:underline flex items-center gap-1">
              <ArrowRight className="h-4 w-4 rotate-180" />
              بازگشت به داشبورد
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Search Form */}
        <section className="mb-8 animate-fade-in-up">
          <Card className="glass border-primary/20">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleSearch} className="space-y-6">
                <div>
                  <label htmlFor="product" className="block text-sm font-medium text-foreground mb-2">
                    نام کالا یا محصول
                  </label>
                  <div className="relative">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="product"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="مثال: گل رز مینیاتوری، چای سبز، پوست پوست، موبایل، لوازم یدکی..."
                      className="pr-12 text-lg"
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">حداقل ۲ کاراکتر وارد کنید</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="market" className="block text-sm font-medium text-foreground mb-2">
                      بازار هدف
                    </label>
                    <select
                      id="market"
                      value={targetMarket}
                      onChange={(e) => setTargetMarket(e.target.value)}
                      className="w-full"
                      disabled={isLoading}
                    >
                      <option value="global">🌍 جهانی (Global)</option>
                      <option value="middle-east">🕌 خاورمیانه</option>
                      <option value="europe">🇪🇺 اروپا</option>
                      <option value="asia">🌏 آسیا</option>
                      <option value="africa">🌍 آفریقا</option>
                      <option value="cIS">🇷🇺 کشورهای-СНГ</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-foreground mb-2">
                      ارز ترجیحی
                    </label>
                    <select
                      id="currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full"
                      disabled={isLoading}
                    >
                      <option value="USD">🇺🇸 دلار آمریکا (USD)</option>
                      <option value="EUR">🇪🇺 یورو (EUR)</option>
                      <option value="IRR">🇮🇷 ریال ایران (IRR)</option>
                      <option value="TRY">🇹🇷 لیر ترکیه (TRY)</option>
                      <option value="AED">🇦🇪 درهم امارات (AED)</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <Button
                      type="submit"
                      className="w-full h-12 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 group"
                      disabled={isLoading || !query.trim()}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          در حال جستجو با AI...
                        </>
                      ) : (
                        <>
                          <Search className="mr-2 h-5 w-5" />
                          جستجوی هوشمند
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        {/* Error Message */}
        {error && (
          <div className="mb-6 animate-fade-in-up">
            <Card className="border-destructive/50 bg-destructive/5">
              <CardContent className="p-4 flex items-center gap-3 text-destructive">
                <span className="text-lg">⚠️</span>
                <span>{error}</span>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Results */}
        {result && (
          <section className="space-y-6 animate-fade-in-up">
            {/* Product Summary */}
            <Card className="border-primary/20">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-sm px-3 py-1">
                        {result.category}
                      </Badge>
                      <Badge variant="outline" className="text-sm px-3 py-1">
                        {result.priceRange.terms}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                      {result.product}
                    </CardTitle>
                    <CardDescription>{result.marketOverview}</CardDescription>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-3xl font-bold text-foreground">
                      {formatPrice(result.priceRange.min, result.priceRange.max, result.priceRange.currency, result.priceRange.unit, result.priceRange.terms)}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">قیمت تقریبی بازار</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="gap-1">
                    <DollarSign className="h-3 w-3" />
                    {result.priceRange.currency}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Package className="h-3 w-3" />
                    {result.priceRange.unit}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Globe className="h-3 w-3" />
                    {targetMarket}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Export Tips */}
            {result.exportTips.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-500" />
                    نکات کلیدی صادرات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.exportTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                        <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Sellers */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-blue-500" />
                    فروشندگان و تأمین‌کنندگان پیشنهادی
                  </CardTitle>
                  <Badge variant="secondary">{result.sellers.length} فروشنده</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {result.sellers.map((seller, index) => (
                    <div
                      key={index}
                      className="group relative overflow-hidden rounded-xl border border-border/50 bg-card hover:border-primary/30 transition-all duration-300"
                    >
                      {/* Accent bar */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                                <Building2 className="h-6 w-6 text-purple-500" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-lg text-foreground">{seller.name}</h4>
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Globe className="h-3.5 w-3.5" />
                                  {seller.location}
                                </p>
                              </div>
                            </div>

                            {/* Price & MOQ */}
                            <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium">
                                <DollarSign className="h-4 w-4" />
                                {seller.priceRange}
                              </span>
                              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                                <Package className="h-4 w-4" />
                                MOQ: {seller.moq}
                              </span>
                              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400">
                                <Truck className="h-4 w-4" />
                                {seller.shipping}
                              </span>
                            </div>

                            {/* Certifications */}
                            {seller.certifications.length > 0 && (
                              <div className="flex flex-wrap gap-2 mb-3">
                                {seller.certifications.map((cert, i) => (
                                  <Badge key={i} variant="outline" className="gap-1 text-xs">
                                    <CheckCircle className="h-3 w-3" />
                                    {cert}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {/* Payment & Notes */}
                            <div className="grid gap-3 sm:grid-cols-2 text-sm">
                              <div className="p-3 rounded-lg bg-muted/30">
                                <p className="text-xs text-muted-foreground mb-1">شرایط پرداخت</p>
                                <p className="font-medium">{seller.paymentTerms}</p>
                              </div>
                              <div className="p-3 rounded-lg bg-muted/30">
                                <p className="text-xs text-muted-foreground mb-1">نکته کلیدی</p>
                                <p className="font-medium text-foreground line-clamp-1">{seller.notes}</p>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-2 sm:flex-row">
                            {seller.website !== 'N/A' && (
                              <a
                                href={seller.website.startsWith('http') ? seller.website : `https://${seller.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors group"
                              >
                                <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                وب‌سایت
                              </a>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center gap-2"
                              onClick={() => navigator.clipboard.writeText(seller.contact)}
                            >
                              کپی تماس
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Disclaimer */}
            <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10">
              <CardContent className="p-4 flex items-start gap-3 text-amber-800 dark:text-amber-200">
                <span className="text-lg">⚠️</span>
                <p className="text-sm">{result.disclaimer}</p>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Empty State */}
        {!result && !isLoading && !error && (
          <section className="animate-fade-in-up">
            <Card className="text-center py-16">
              <CardContent>
                <div className="p-4 rounded-full bg-gradient-to-br from-purple-500/10 to-pink-500/10 w-fit mx-auto mb-6">
                  <Sparkles className="h-12 w-12 text-purple-500 mx-auto" />
                </div>
                <h3 className="text-xl font-semibold mb-2">شروع کنید</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  نام کالا یا محصول مورد نظرتان را وارد کنید. هوش مصنوعی قیمت‌های بازار، فروشندگان معتبر و جزئیات صادراتی را برایتان 찾아드립니다.
                </p>
                <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
                  <Badge variant="outline">گل رز مینیاتوری</Badge>
                  <Badge variant="outline">چای سبز ارگانیک</Badge>
                  <Badge variant="outline">پوست پوست مرغ</Badge>
                  <Badge variant="outline">زعفران 슈پرنگین</Badge>
                  <Badge variant="outline">ماشین‌آلات بسته‌بندی</Badge>
                </div>
              </CardContent>
            </Card>
          </section>
        )}
      </main>
    </div>
  )
}