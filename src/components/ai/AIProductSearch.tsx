'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Search, Sparkles, DollarSign, Truck, MapPin, Package, ExternalLink, Copy, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Seller {
  name: string
  location: string
  price: string
  minOrder: string
  contact: string
  notes: string
}

interface ProductSearchResult {
  product: string
  averagePrice: string
  currency: string
  priceType: string
  sellers: Seller[]
  specifications: Record<string, any>
  exportInfo: {
    fobPrice: string
    shippingTerms: string
    leadTime: string
    packaging: string
  }
  marketTrend: string
  lastUpdated: string
  sources: string[]
}

export function AIProductSearch({ onClose, onTaskCreate }: { onClose?: () => void; onTaskCreate?: () => void }) {
  const [product, setProduct] = useState('')
  const [category, setCategory] = useState('')
  const [region, setRegion] = useState('Iran/Export')
  const [result, setResult] = useState<ProductSearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product.trim()) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/ai-product-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, category, region }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || 'Search failed')
      }

      // Read the streaming response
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

      // Extract JSON from the stream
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
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const fillTaskForm = () => {
    if (!result) return
    
    const taskData = {
      title: `Price Research: ${result.product}`,
      description: `AI-powered market research for ${result.product} with ${result.sellers.length} sellers`,
      category: 'Research',
      request: `Find current prices and sellers for ${result.product}`,
      results: JSON.stringify(result, null, 2),
      metadata: {
        aiGenerated: true,
        product: result.product,
        averagePrice: result.averagePrice,
        currency: result.currency,
        priceType: result.priceType,
        marketTrend: result.marketTrend,
        exportInfo: result.exportInfo,
        sources: result.sources,
      },
      images: [],
      links: result.sources,
      files: [],
      status: 'COMPLETED' as const,
    }

    // Store in localStorage for the task form to pick up
    localStorage.setItem('aiTaskDraft', JSON.stringify(taskData))
    
    // Call onTaskCreate callback
    if (onTaskCreate) {
      onTaskCreate()
    }
  }

  return (
    <Card className="glass border-primary/20">
      <CardHeader className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">جستجوی هوشمند قیمت و فروشندگان</CardTitle>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="product">نام محصول *</Label>
              <Input
                id="product"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="مثال: گل رز مینیاتوری، آیفون ۱۵، پسته اکبری، کفش ایمنی"
                disabled={loading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="category">دسته‌بندی</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="اختیاری: گل و گیاه، الکترونیک، غذا..."
                disabled={loading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="region">بازار هدف</Label>
              <Input
                id="region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Iran/Export"
                disabled={loading}
              />
            </div>
          </div>
          
          <Button 
            type="submit" 
            disabled={loading || !product.trim()}
            className="w-full sm:w-auto group"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                در حال جستجو با AI...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                جستجو و یافتن فروشندگان
              </>
            )}
          </Button>
        </form>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-4 animate-fade-in-up border-t border-border/50 pt-4">
            {/* Summary Card */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="p-3 rounded-xl bg-primary/10 dark:bg-primary/20 border border-primary/20">
                <p className="text-xs text-muted-foreground">قیمت متوسط</p>
                <p className="text-xl font-bold text-primary">{result.averagePrice} {result.currency}</p>
                <p className="text-xs text-muted-foreground">{result.priceType}</p>
              </div>
              <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                <p className="text-xs text-muted-foreground">تعداد فروشندگان</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{result.sellers.length}</p>
                <p className="text-xs text-muted-foreground">یافته شده</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800">
                <p className="text-xs text-muted-foreground">روند بازار</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400 capitalize">{result.marketTrend}</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800">
                <p className="text-xs text-muted-foreground">شرایط حمل</p>
                <p className="text-sm font-bold text-purple-700 dark:text-purple-400">{result.exportInfo.shippingTerms}</p>
              </div>
            </div>

            {/* Sellers Table */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Truck className="h-5 w-5" />
                فروشندگان پیدا شده
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b border-border">
                      <th className="pb-2 px-3 font-medium">فروشنده</th>
                      <th className="pb-2 px-3 font-medium">موقعیت</th>
                      <th className="pb-2 px-3 font-medium">قیمت</th>
                      <th className="pb-2 px-3 font-medium">حداقل سفارش</th>
                      <th className="pb-2 px-3 font-medium">تماس</th>
                      <th className="pb-2 px-3 font-medium">عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.sellers.map((seller, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-3">
                          <p className="font-medium">{seller.name}</p>
                          {seller.notes && <p className="text-xs text-muted-foreground">{seller.notes}</p>}
                        </td>
                        <td className="py-3 px-3">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {seller.location}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-primary flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            {seller.price}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Package className="h-3 w-3" />
                            {seller.minOrder}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <a href={seller.contact.startsWith('http') ? seller.contact : `mailto:${seller.contact}`} 
                             target="_blank" rel="noopener noreferrer"
                             className="text-primary hover:underline flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" />
                            {seller.contact.length > 30 ? seller.contact.substring(0, 30) + '...' : seller.contact}
                          </a>
                        </td>
                        <td className="py-3 px-3">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => copyToClipboard(JSON.stringify(seller, null, 2))}
                            className="text-muted-foreground hover:text-primary"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Export Info */}
            {result.exportInfo && (
              <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  اطلاعات صادراتی
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div><span className="text-muted-foreground">قیمت FOB: </span><span className="font-medium">{result.exportInfo.fobPrice}</span></div>
                  <div><span className="text-muted-foreground">شرایط حمل: </span><span className="font-medium">{result.exportInfo.shippingTerms}</span></div>
                  <div><span className="text-muted-foreground">زمان تحویل: </span><span className="font-medium">{result.exportInfo.leadTime}</span></div>
                  <div><span className="text-muted-foreground">بسته‌بندی: </span><span className="font-medium">{result.exportInfo.packaging}</span></div>
                </div>
              </div>
            )}

            {/* Specifications */}
            {result.specifications && Object.keys(result.specifications).length > 0 && (
              <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
                <h4 className="font-semibold mb-3">مشخصات فنی</h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(result.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-1 border-b border-border/50">
                      <span className="text-muted-foreground">{key}</span>
                      <span className="font-medium">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-border/50">
              <Button onClick={fillTaskForm} className="group" size="lg">
                <Sparkles className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
                ایجاد تسک از این نتایج
              </Button>
              <Button 
                variant="outline" 
                onClick={() => copyToClipboard(JSON.stringify(result, null, 2))}
                className="gap-1"
              >
                <Copy className="h-4 w-4" />
                کپی JSON کامل
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}