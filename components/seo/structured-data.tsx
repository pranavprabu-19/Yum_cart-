import Script from 'next/script';

interface StructuredDataProps {
    type: 'Restaurant' | 'Menu';
    data: any;
}

export function StructuredData({ type, data }: StructuredDataProps) {
    const jsonLd = type === 'Restaurant' ? {
        '@context': 'https://schema.org',
        '@type': 'Restaurant',
        name: data.name,
        image: data.image,
        description: data.description,
        address: {
            '@type': 'PostalAddress',
            streetAddress: data.address,
            addressLocality: data.city,
            addressRegion: data.state,
            addressCountry: 'IN'
        },
        geo: {
            '@type': 'GeoCoordinates',
            latitude: data.latitude,
            longitude: data.longitude
        },
        url: typeof window !== 'undefined' ? window.location.href : '',
        telephone: data.phone,
        servesCuisine: data.cuisine,
        priceRange: '₹₹',
        openingHoursSpecification: [
            {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: [
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday',
                    'Sunday'
                ],
                opens: data.openTime,
                closes: data.closeTime
            }
        ],
        aggregateRating: data.rating > 0 ? {
            '@type': 'AggregateRating',
            ratingValue: data.rating,
            reviewCount: data.reviewCount || 1,
            bestRating: 5,
            worstRating: 1
        } : undefined
    } : null; // Add other types like Menu later

    if (!jsonLd) return null;

    return (
        <Script
            id={`json-ld-${type.toLowerCase()}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}
