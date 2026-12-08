export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();
    const { paymentId } = body;

    if (!paymentId) {
      return new Response(JSON.stringify({ error: "paymentId مطلوب" }), { status: 400 });
    }

    const piRes = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
      method: "POST",
      headers: {
        Authorization: `Key ${env.PI_API_KEY}`,
        "Content-Type": "application/json",
      },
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
