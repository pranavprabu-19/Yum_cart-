
"use server"

import prisma from "@yum-cart/database"

export async function getAvailableLocations() {
    // Fetch distinct states
    const locations = await prisma.restaurant.findMany({
        select: {
            state: true,
            city: true
        } as any,
        distinct: ['state', 'city'] as any
    })

    // Transform into a structured object: { [State]: [City1, City2, ...] }
    const groupedLocations: Record<string, string[]> = {}

        ; (locations as any[]).forEach((loc: any) => {
            const state = loc.state || "Other"
            const city = loc.city || "Other"

            if (!groupedLocations[state]) {
                groupedLocations[state] = []
            }
            if (!groupedLocations[state].includes(city)) {
                groupedLocations[state].push(city)
            }
        })

    // Sort states and cities
    const sortedStates = Object.keys(groupedLocations).sort()
    const result = sortedStates.map(state => ({
        state,
        cities: groupedLocations[state].sort()
    }))

    return result
}
