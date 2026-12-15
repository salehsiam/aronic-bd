import type { CollectionConfig } from 'payload'
import { isAdmin, publicRead } from '@/lib/access'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'stock', 'isActive'],
  },
  access: {
    read: publicRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation }) => {
        // Shudhu dam ba discount bodlale salePrice abar hisab hobe.
        // Stock kombar shomoy (partial update) discount muche jabe na.
        const touchesPricing =
          operation === 'create' || 'price' in data || 'discountPercent' in data
        if (!touchesPricing) return data

        const price = data.price ?? originalDoc?.price
        const discount =
          'discountPercent' in data ? data.discountPercent : originalDoc?.discountPercent

        if (price && discount && discount > 0) {
          data.salePrice = Math.round(price - (price * discount) / 100)
        } else {
          data.salePrice = null
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL-friendly name, jemon: mens-cotton-shirt',
      },
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'discountPercent',
      type: 'number',
      min: 0,
      max: 90,
      admin: {
        description: 'Discount ',
      },
    },
    {
      name: 'salePrice',
      type: 'number',
      min: 0,
      admin: {
        description: 'Automatic calculate ',
        readOnly: false,
      },
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
    },
    {
      name: 'sizes',
      type: 'array',
      fields: [
        {
          name: 'size',
          type: 'select',
          options: ['S', 'M', 'L', 'XL', 'XXL'],
          required: true,
        },
        {
          name: 'stock',
          type: 'number',
          required: true,
          min: 0,
          defaultValue: 0,
        },
      ],
    },
    {
      name: 'sku',
      type: 'text',
      unique: true,
      admin: {
        description: 'Product code, jemon ARN-001',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'isNewArrival',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'On korle New Arrivals page e dekhabe',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Off korle product shop e dekhabe na',
      },
    },
  ],
}