export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { paymentId } = req.body || {};
    const apiKey = process.env.PI_API_KEY;

    if (!paymentId) {
      return res.status(400).json({ error: "Missing paymentId" });
    }
    if (!apiKey) {
      return res.status(500).json({ error: "Missing PI_API_KEY" });
    }

    const response = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Approve failed" });
  }
}
