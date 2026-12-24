const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {headers:corsHeaders});
    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return Response.json({error:"Ruta no encontrada"}, {status:404, headers:corsHeaders});
    }
    if (!env.AI_API_KEY || !env.AI_BASE_URL || !env.AI_MODEL) {
      return Response.json({error:"El servidor aún no está configurado."}, {status:503, headers:corsHeaders});
    }
    try {
      const body = await request.json();
      const message = String(body.message || "").slice(0, 4000);
      if (!message.trim()) return Response.json({error:"Mensaje vacío"}, {status:400, headers:corsHeaders});
      const history = Array.isArray(body.history) ? body.history.slice(-12).map(item => ({
        role: item.role === "assistant" ? "assistant" : "user",
        content: String(item.content || "").slice(0, 4000)
      })) : [];
      const upstream = await fetch(env.AI_BASE_URL.replace(/\\/$/, "") + "/chat/completions", {
        method:"POST",
        headers:{"Authorization":"Bearer " + env.AI_API_KEY, "Content-Type":"application/json"},
        body:JSON.stringify({
          model:env.AI_MODEL,
          messages:[
            {role:"system",content:"Eres SILVER, un asistente personal útil, claro y educado. Responde en español de España. No afirmes haber realizado acciones que no hayas realizado. No solicites contraseñas ni claves."},
            ...history,
            {role:"user",content:message}
          ],
          temperature:0.7
        })
      });
      if (!upstream.ok) {
        const detail = await upstream.text();
        console.error("Proveedor IA:", upstream.status, detail.slice(0,500));
        return Response.json({error:"El proveedor de IA ha rechazado la petición."}, {status:502, headers:corsHeaders});
      }
      const data = await upstream.json();
      const reply = data.choices?.[0]?.message?.content;
      if (!reply) throw new Error("Respuesta del proveedor vacía");
      return Response.json({reply}, {headers:{...corsHeaders,"Cache-Control":"no-store"}});
    } catch (error) {
      console.error(error);
      return Response.json({error:"Error interno del servidor."}, {status:500, headers:corsHeaders});
    }
  }
};
