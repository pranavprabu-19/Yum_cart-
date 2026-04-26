import Script from "next/script"

export function StructuredData({ type, data }: { type: string, data: any }) {
    const structuredData = {
        "@context": "https://schema.org",
        "@type": type,
        "name": data.name,
        "image": data.image,
        "address": {
            "@type": "PostalAddress",
            "streetAddress": data.address
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": data.latitude,
            "longitude": data.longitude
        },
        "url": "", // Can be filled if we have the canonical URL
        "telephone": data.phone || "",
        "priceRange": "$$" // Default
    }

    return (
        <Script
            id="structured-data"
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
    )
}
