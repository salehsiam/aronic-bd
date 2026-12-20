import crypto from 'crypto'

const GRAPH_VERSION = 'v21.0'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://aronicbd.com'

const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex')
const clean = (v?: string | null) => (v ?? '').trim().toLowerCase()

// 01712345678 -> 8801712345678 (Meta country code shoho digit chay)
function hashPhone(raw?: string | null) {
    let d = (raw ?? '').replace(/\D/g, '')
    if (!d) return undefined
    if (d.startsWith('880')) {
        // thik ache
    } else if (d.startsWith('0')) {
        d = '88' + d
    } else if (d.length === 10 && d.startsWith('1')) {
        d = '880' + d
    }
    return sha256(d)
}

export async function sendCapiPurchase(doc: any, req: any) {
    const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID
    const token = process.env.META_CAPI_TOKEN
    if (!pixelId || !token) return

    const items = (Array.isArray(doc.items) ? doc.items : []).map((i: any) => ({
        id: String(typeof i.product === 'object' ? i.product.id : i.product),
        quantity: i.quantity,
        item_price: i.priceAtPurchase,
    }))

    const [first, ...rest] = clean(doc.customerName).split(/\s+/)
    const last = rest.join(' ')

    const ip = req?.headers?.get?.('x-forwarded-for')?.split(',')[0]?.trim()
    const ua = req?.headers?.get?.('user-agent')

    const user_data: Record<string, any> = {
        ph: hashPhone(doc.customerPhone) ? [hashPhone(doc.customerPhone)] : undefined,
        em: doc.customerEmail ? [sha256(clean(doc.customerEmail))] : undefined,
        fn: first ? [sha256(first)] : undefined,
        ln: last ? [sha256(last)] : undefined,
        country: [sha256('bd')],
        external_id: doc.customer
            ? [sha256(String(typeof doc.customer === 'object' ? doc.customer.id : doc.customer))]
            : undefined,
        client_ip_address: ip || undefined,
        client_user_agent: ua || undefined,
    }

    const body: Record<string, any> = {
        access_token: token,
        data: [
            {
                event_name: 'Purchase',
                event_time: Math.floor(Date.now() / 1000),
                event_id: doc.orderNumber, // browser Pixel er eventID er shathe same
                action_source: 'website',
                event_source_url: `${SITE_URL}/order-confirmation?order=${doc.orderNumber}`,
                user_data,
                custom_data: {
                    value: doc.subtotal ?? doc.total, // delivery charge chara
                    currency: 'BDT',
                    content_type: 'product',
                    content_ids: items.map((i: any) => i.id),
                    contents: items,
                    num_items: items.reduce((s: number, i: any) => s + (i.quantity || 0), 0),
                },
            },
        ],
    }

    if (process.env.META_CAPI_TEST_CODE) body.test_event_code = process.env.META_CAPI_TEST_CODE

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)

    try {
        const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: controller.signal,
        })
        if (!res.ok) console.error('Meta CAPI failed:', res.status, await res.text())
    } catch (err) {
        console.error('Meta CAPI error:', err)
    } finally {
        clearTimeout(timer)
    }
}