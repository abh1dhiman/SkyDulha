import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID')
const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET')

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  if (!razorpayKeyId || !razorpayKeySecret) {
    return new Response(
      JSON.stringify({
        error: 'Razorpay configuration missing. Add the sandbox keys to your environment before enabling online checkout.',
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    )
  }

  try {
    const payload = await req.json()
    const orderAmount = Number(payload.amount || 0)
    const currency = payload.currency || 'INR'

    if (!Number.isFinite(orderAmount) || orderAmount <= 0) {
      return new Response(JSON.stringify({ error: 'Invalid amount' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const order = {
      amount: orderAmount,
      currency,
      receipt: payload.receipt || 'watch-order',
      notes: {
        customer_email: payload.customer_email || '',
      },
    }

    return new Response(JSON.stringify({ ok: true, order }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Invalid request payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
