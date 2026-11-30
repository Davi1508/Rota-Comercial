// E-mail avulso pelo Brevo, com remetente do Rota Comercial.
// Só aceita: o código secreto do agendador (x-cron) ou um token de uso único (x-token) criado no banco.
import { createClient } from "jsr:@supabase/supabase-js@2";

const emailOk = (e: unknown) => typeof e === "string" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("método", { status: 405 });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const tok = req.headers.get("x-token");
  const { data: ok } = tok
    ? await sb.rpc("email_token_usar", { p: tok })
    : await sb.rpc("cron_emails_ok", { p: req.headers.get("x-cron") || "" });
  if (ok !== true) return new Response("negado", { status: 401 });

  let b: any;
  try { b = await req.json(); } catch { return new Response("json", { status: 400 }); }
  if (!emailOk(b.para) || typeof b.assunto !== "string" || typeof b.texto !== "string") return new Response("campos", { status: 400 });
  if (b.responder_para && !emailOk(b.responder_para)) return new Response("responder_para", { status: 400 });

  const chave = Deno.env.get("BREVO_API_KEY");
  if (!chave) return new Response("sem chave", { status: 500 });
  const remetente = Deno.env.get("EMAIL_REMETENTE") || "contato@rotacomercial.app.br";
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:22px;color:#111">${
    esc(b.texto).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n/g, "<br>")}</div>`;
  const corpo: any = {
    sender: { name: b.nome_remetente || "Rota Comercial", email: remetente },
    to: [{ email: b.para, name: b.nome_para || undefined }],
    replyTo: { email: b.responder_para || remetente, name: b.nome_remetente || "Rota Comercial" },
    subject: b.assunto,
    textContent: b.texto,
    htmlContent: html,
  };
  if (b.anexo_base64 && b.anexo_nome) corpo.attachment = [{ content: b.anexo_base64, name: b.anexo_nome }];

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": chave, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(corpo),
  });
  const t = await r.text();
  return new Response(JSON.stringify({ status: r.status, resposta: t }), { status: r.ok ? 200 : 502, headers: { "content-type": "application/json" } });
});
