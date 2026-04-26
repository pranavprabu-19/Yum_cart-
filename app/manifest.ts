import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'YumCart - Premium Food Delivery',
        short_name: 'YumCart',
        description: 'Order food from the best restaurants near you.',
        start_url: '/',
        gcm_sender_id: '23248344617',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#f97316',
        icons: [
            {
                src: '/icons/icon-192x192.png',
                sizes: '192x192',
                type: 'image/png',
            },
            {
                src: '/icons/icon-512x512.png',
                sizes: '512x512',
                type: 'image/png',
            },
        ],
    } as any
}
