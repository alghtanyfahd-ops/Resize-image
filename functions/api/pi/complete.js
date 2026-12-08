export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();
    const { paymentId, txid } = body;

    if (!paymentId || !txid) {
      return new Response(JSON.stringify({ error: "paymentId و txid مطلوبان" }), { status: 400 });
    }

    const piRes = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Key ${env.PI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ txid }),
    });

    const data = await piRes.json();
    return new Response(JSON.stringify(data), {
      status: piRes.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
