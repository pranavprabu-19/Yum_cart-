
import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default async function DebugRestaurantsPage() {
    const restaurants = await prisma.restaurant.findMany({
        orderBy: [
            // @ts-expect-error: Stale Prisma type definition in IDE
            { state: 'asc' },
            // @ts-expect-error: Stale Prisma type definition in IDE
            { city: 'asc' },
            { name: 'asc' }
        ],
        include: {
            menu: {
                select: {
                    id: true,
                    category: true,
                    isVeg: true
                }
            }
        }
    })

    // Group by State -> City
    // Using any purely to bypass stale IDE types for new fields 'state' and 'city'
    // At runtime, these fields exist because we just migrated and seeded.
    const grouped = (restaurants as any[]).reduce((acc: any, r: any) => {
        const state = r.state || "Unknown State"
        const city = r.city || "Unknown City"

        if (!acc[state]) acc[state] = {}
        if (!acc[state][city]) acc[state][city] = []

        acc[state][city].push(r)
        return acc
    }, {} as Record<string, Record<string, any[]>>)

    return (
        <div className="container mx-auto p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">🥗 Restaurant Data Verification</h1>
                <Badge variant="outline" className="text-lg px-4 py-2">
                    Total Restaurants: {restaurants.length}
                </Badge>
            </div>

            {Object.entries(grouped).map(([state, cities]) => (
                <div key={state} className="space-y-4">
                    <h2 className="text-2xl font-semibold bg-gray-100 p-4 rounded-lg border-l-4 border-blue-500">
                        {state}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ml-4">
                        {Object.entries(cities as any).map(([city, cityRestaurants]: [string, any]) => (
                            <Card key={city} className="border-2">
                                <CardHeader className="bg-gray-50 pb-2">
                                    <CardTitle className="flex justify-between items-center">
                                        <span>{city}</span>
                                        <Badge>{cityRestaurants.length} Places</Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-4">
                                    {cityRestaurants.map((r: any) => (
                                        <div key={r.id} className="border-b last:border-0 pb-2 last:pb-0">
                                            <div className="flex justify-between font-medium">
                                                <span>{r.name}</span>
                                                <span className="text-sm text-gray-500">⭐ {r.rating}</span>
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1 flex gap-2">
                                                <span>{r.cuisine}</span>
                                                <span>•</span>
                                                <span>{r.menu.length} Items</span>
                                                <span>({r.menu.filter((i: any) => i.isVeg).length} Veg)</span>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}
