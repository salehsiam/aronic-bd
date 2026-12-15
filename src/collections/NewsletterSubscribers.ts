import type { CollectionConfig } from 'payload'
import { isAdmin, publicRead } from '@/lib/access'

export const NewsletterSubscribers: CollectionConfig = {
    slug: 'newsletter-subscribers',
    admin: {
        useAsTitle: 'email',
        defaultColumns: ['email', 'createdAt'],
    },
    access: {
        read: isAdmin,       // aage je kono logged-in user shob email dekhte parto
        create: () => true,  // shobai subscribe korte parbe
        update: isAdmin,
        delete: isAdmin,
    },
    fields: [
        {
            name: 'email',
            type: 'email',
            required: true,
            unique: true,
        },
    ],
}