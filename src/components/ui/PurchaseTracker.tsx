'use client'

import { useEffect } from 'react'
import { pixelEvent } from '@/lib/pixel'
import { useCartStore } from '@/store/cartStore'

type StoredItem = { productId: string; quantity: number; price: number }

export function PurchaseTracker({ orderNumber }: { orderNumber?: string }) {
    const clearCart = useCartStore((state) => state.clearCart)

    useEffect(() => {
        clearCart()

        try {
            const raw = sessionStorage.getItem('aronic_last_order')
            if (!raw) return

            const order = JSON.parse(raw)
            if (orderNumber && order.orderNumber !== orderNumber) return
            sessionStorage.removeItem('aronic_last_order')

            const items: StoredItem[] = Array.isArray(order.items) ? order.items : []

            pixelEvent(
                'Purchase',
                {
                    value: order.subtotal ?? order.total,
                    currency: 'BDT',
                    content_type: 'product',
                    content_ids: items.map((i) => i.productId),
                    contents: items.map((i) => ({
                        id: i.productId,
                        quantity: i.quantity,
                        item_price: i.price,
                    })),
                    num_items: items.reduce((sum, i) => sum + i.quantity, 0),
                },
                order.orderNumber ?? orderNumber,
            )
        } catch { }
    }, [orderNumber, clearCart])

    return null
}