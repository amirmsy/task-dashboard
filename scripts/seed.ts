import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const tasks = [
    {
      title: 'LED Advertising Van Research',
      description: 'Found and compared advertising LED vans available online with specifications and pricing',
      category: 'Research',
      request: 'Find advertising LED vans available online, including images, specifications, prices, and source links',
      results: JSON.stringify({
        vans: [
          { model: 'LED Van Pro 2024', price: '$45,000', screenSize: '12 sqm', brightness: '6000 nits', source: 'https://example.com/van1' },
          { model: 'Mobile Billboard X1', price: '$38,000', screenSize: '10 sqm', brightness: '5500 nits', source: 'https://example.com/van2' },
          { model: 'AdTruck Elite', price: '$52,000', screenSize: '15 sqm', brightness: '7000 nits', source: 'https://example.com/van3' },
        ],
        comparison: 'LED Van Pro 2024 offers best value for money',
      }, null, 2),
      metadata: { sources: 3, comparisonDone: true },
      images: [
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800',
        'https://images.unsplash.com/photo-1566577134770-3d85bb3a9cc4?w=800',
      ],
      links: [
        'https://example.com/van1',
        'https://example.com/van2',
        'https://example.com/van3',
      ],
      files: [],
      status: 'COMPLETED' as const,
    },
    {
      title: 'Building Entrance Design Concept',
      description: 'Created architectural design concepts for a modern building entrance with glass facade',
      category: 'Design',
      request: 'Design a modern building entrance with glass facade, automatic doors, and integrated lighting',
      results: JSON.stringify({
        concepts: [
          { name: 'Minimalist Glass', description: 'Floor-to-ceiling glass with minimal framing', materials: ['Glass', 'Steel', 'Stone'] },
          { name: 'Curved Canopy', description: 'Organic curved canopy with integrated LED lighting', materials: ['Glass', 'Aluminum', 'Composite'] },
          { name: 'Double-Height Atrium', description: 'Grand double-height entrance with suspended art', materials: ['Glass', 'Steel', 'Concrete'] },
        ],
        recommended: 'Curved Canopy for modern aesthetic',
      }, null, 2),
      metadata: { concepts: 3, recommendedIndex: 1 },
      images: [
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
        'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=800',
      ],
      links: [
        'https://archdaily.com',
        'https://dezeen.com',
      ],
      files: ['designs/entrance-concept-v1.fig', 'designs/entrance-concept-v2.fig'],
      status: 'COMPLETED' as const,
    },
    {
      title: 'Car Price Comparison - Electric SUVs 2024',
      description: 'Researched and compared electric SUV prices across major manufacturers',
      category: 'Research',
      request: 'Compare electric SUV prices for 2024 models including Tesla Model Y, Ford Mustang Mach-E, Hyundai Ioniq 5, Kia EV6',
      results: JSON.stringify({
        comparison: [
          { model: 'Tesla Model Y', basePrice: 44990, range: '330 mi', charging: 'Supercharger', taxCredit: 7500 },
          { model: 'Ford Mustang Mach-E', basePrice: 39995, range: '312 mi', charging: 'BlueOval', taxCredit: 7500 },
          { model: 'Hyundai Ioniq 5', basePrice: 41800, range: '303 mi', charging: 'Electrify America', taxCredit: 7500 },
          { model: 'Kia EV6', basePrice: 42600, range: '310 mi', charging: 'Electrify America', taxCredit: 7500 },
        ],
        bestValue: 'Ford Mustang Mach-E',
        bestRange: 'Tesla Model Y',
      }, null, 2),
      metadata: { modelsCompared: 4, dataSource: 'Manufacturer websites + EPA' },
      images: [
        'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
        'https://images.unsplash.com/photo-1617788131761-7240ce305724?w=800',
      ],
      links: [
        'https://tesla.com/modely',
        'https://ford.com/suvs/mach-e',
        'https://hyundai.com/ioniq5',
        'https://kia.com/ev6',
      ],
      files: [],
      status: 'COMPLETED' as const,
    },
    {
      title: 'Product Research - Ergonomic Office Chair',
      description: 'Compared top ergonomic office chairs for home office setup',
      category: 'Shopping',
      request: 'Find the best ergonomic office chair under $1000 with lumbar support, adjustable arms, and breathable mesh',
      results: JSON.stringify({
        chairs: [
          { model: 'Herman Miller Aeron', price: 995, rating: 4.8, warranty: '12 years', features: ['PostureFit SL', '8Z Pellicle', 'Forward tilt'] },
          { model: 'Steelcase Gesture', price: 879, rating: 4.7, warranty: '12 years', features: ['3D LiveBack', 'Core equalizer', '4D arms'] },
          { model: 'Branch Ergonomic Chair', price: 329, rating: 4.5, warranty: '7 years', features: ['Adjustable lumbar', 'Mesh back', '8 adjustments'] },
          { model: 'Autonomous ErgoChair Pro', price: 499, rating: 4.4, warranty: '5 years', features: ['Adjustable headrest', 'Mesh', 'Tilt tension'] },
        ],
        recommendation: 'Branch Ergonomic Chair for best value, Herman Miller Aeron for premium',
      }, null, 2),
      metadata: { budget: 1000, chairsCompared: 4 },
      images: [
        'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=800',
        'https://images.unsplash.com/photo-1589384215616-5c9e6e2f0c6b?w=800',
      ],
      links: [
        'https://hermanmiller.com/aeron',
        'https://steelcase.com/gesture',
        'https://branchfurniture.com/ergonomic-chair',
        'https://autonomous.ai/ergonomic-chair',
      ],
      files: [],
      status: 'COMPLETED' as const,
    },
    {
      title: 'Travel Planning - Japan Cherry Blossom 2025',
      description: 'Planned itinerary for Japan cherry blossom season with flights, hotels, and activities',
      category: 'Travel',
      request: 'Plan a 14-day Japan trip during cherry blossom season 2025 including Tokyo, Kyoto, Osaka, and Hiroshima',
      results: JSON.stringify({
        itinerary: [
          { day: '1-4', location: 'Tokyo', highlights: ['Shinjuku Gyoen', 'Ueno Park', 'Chidorigafuchi'], hotel: 'Park Hyatt Tokyo' },
          { day: '5-8', location: 'Kyoto', highlights: ['Maruyama Park', 'Philosopher Path', 'Arashiyama'], hotel: 'Four Seasons Kyoto' },
          { day: '9-11', location: 'Osaka', highlights: ['Osaka Castle Park', 'Expo 70 Park'], hotel: 'St. Regis Osaka' },
          { day: '12-14', location: 'Hiroshima', highlights: ['Peace Park', 'Miyajima Island'], hotel: 'Sheraton Hiroshima' },
        ],
        estimatedCost: '$8,500 per person',
        bestTime: 'Late March - Early April 2025',
      }, null, 2),
      metadata: { duration: 14, destinations: 4, season: 'cherry-blossom' },
      images: [
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
        'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800',
      ],
      links: [
        'https://japan.travel/en/',
        'https://japantravel.com',
      ],
      files: ['travel/japan-2025-itinerary.pdf'],
      status: 'IN_PROGRESS' as const,
    },
  ]

  for (const task of tasks) {
    await prisma.task.create({ data: task })
  }

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })