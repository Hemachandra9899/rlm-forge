const MODEL_SERVICE_URL = Deno.env.get("MODEL_SERVICE_URL") || "http://model-service:8100";

Deno.serve({ port: 8787 }, async (req: Request) => {
  const url = new URL(req.url);

  if (url.pathname === "/health") {
    return Response.json({
      status: "ok",
      service: "rlm-runtime",
      runtime: "deno",
    });
  }

  if (url.pathname === "/execute" && req.method === "POST") {
    const body = await req.json();

    // Day 1/2 placeholder: ask NVIDIA model for a tiny plan.
    // Later this becomes Pyodide code-generation + execution loop.
    const modelResp = await fetch(`${MODEL_SERVICE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "reasoning",
        messages: [
          {
            role: "system",
            content:
              "You are RLM Forge. Create a short structured plan for the user's research task. Return concise JSON-like text.",
          },
          {
            role: "user",
            content: body.query || "",
          },
        ],
      }),
    });

    const modelResult = await modelResp.json();

    return Response.json({
      status: "ok",
      phase: "nvidia-model-connected",
      input: body,
      modelResult,
    });
  }

  return Response.json({ error: "not found" }, { status: 404 });
});