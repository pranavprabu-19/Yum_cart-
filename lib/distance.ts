export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return Number(d.toFixed(1));
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180);
}

export function estimateDeliveryTime(distanceKm: number): number {
    const preparationTime = 20; // 20 mins base prep time
    const trafficFactor = 1.2; // 20% traffic delay
    const speed = 20; // 20 km/h average speed

    const travelTime = (distanceKm / speed) * 60 * trafficFactor;
    return Math.ceil(preparationTime + travelTime);
}
