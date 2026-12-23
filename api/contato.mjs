/**
 * Recebe o formulário de contato do site do SaleFast e envia por e-mail pela Brevo.
 *
 * O destinatário é fixo: quem chama não escolhe para onde a mensagem vai.
 * A chave fica só no servidor, na variável BREVO_API_KEY da Vercel.
 */
export const config = { maxDuration: 15 };

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const BREVO_ACCOUNT_URL = "https://api.brevo.com/v3/account";
const RECIPIENT = { email: "contato@inftec.com.br", name: "INFTEC Tecnologia" };
const SENDER = { email: "noreply@inftec.com.br", name: "Site SaleFast" };

const SITE_ORIGINS = new Set(["https://www.salefast.com.br", "https://salefast.com.br"]);
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const MAX_BODY_BYTES = 20_000;
const MIN_FILL_MS = 2_000;
const LIMITS = { nome: 120, email: 254, empresa: 120, telefone: 40, mensagem: 4_000 };
const EMAIL = /^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[^\s@<>"(),;:\\]{2,}$/;

// Freio simples contra abuso. A memória é de cada instância da função, então não é um limite exato.
const WINDOW_MS = 10 * 60_000;
const MAX_PER_VISITOR = 5;
const MAX_PER_INSTANCE = 40;
let recent = [];

// Resposta da última verificação, para não consultar a Brevo a cada visita ao site.
const AVAILABLE_TTL_MS = 5 * 60_000;
const UNAVAILABLE_TTL_MS = 60_000;
let availability = null;

export function resetState() {
  recent = [];
  availability = null;
}

/** Disponível só quando a chave existe e a Brevo a aceita a partir deste servidor. */
async function isAvailable(now) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return false;
  if (availability && now < availability.until) return availability.value;
  let value = false;
  try {
    const account = await fetch(BREVO_ACCOUNT_URL, {
      headers: { "api-key": apiKey, Accept: "application/json" },
      signal: AbortSignal.timeout(4_000)
    });
    value = account.ok;
    if (!value) console.error(`contato: a Brevo recusou a verificação (HTTP ${account.status})`);
  } catch (error) {
    console.error(`contato: falha ao verificar a Brevo (${error?.name ?? "erro"})`);
  }
  availability = { value, until: now + (value ? AVAILABLE_TTL_MS : UNAVAILABLE_TTL_MS) };
  return value;
}

function overLimit(visitor, now) {
  recent = recent.filter((entry) => now - entry.at < WINDOW_MS);
  if (recent.length >= MAX_PER_INSTANCE) return true;
  if (recent.filter((entry) => entry.visitor === visitor).length >= MAX_PER_VISITOR) return true;
  recent.push({ visitor, at: now });
  return false;
}

function allowedOrigin(request) {
  const origin = request.headers.get("origin") ?? "";
  if (SITE_ORIGINS.has(origin)) return origin;
  if (process.env.VERCEL_ENV !== "production" && LOCAL_ORIGIN.test(origin)) return origin;
  return null;
}

function reply(status, body, origin) {
  const headers = { "Cache-Control": "no-store", Vary: "Origin" };
  if (origin) headers["Access-Control-Allow-Origin"] = origin;
  if (body === null) return new Response(null, { status, headers });
  return Response.json(body, { status, headers });
}

const singleLine = (value) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim() : "";
const multiLine = (value) =>
  typeof value === "string"
    ? value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim()
    : "";

export function readContact(data) {
  const contact = {
    nome: singleLine(data?.nome),
    email: singleLine(data?.email),
    empresa: singleLine(data?.empresa),
    telefone: singleLine(data?.telefone),
    mensagem: multiLine(data?.mensagem)
  };
  const invalid = Object.keys(LIMITS).filter((field) => contact[field].length > LIMITS[field]);
  if (!contact.nome) invalid.push("nome");
  if (!EMAIL.test(contact.email)) invalid.push("email");
  if (!contact.mensagem) invalid.push("mensagem");
  return { contact, invalid: [...new Set(invalid)] };
}

export function buildEmail(contact) {
  return {
    sender: SENDER,
    to: [RECIPIENT],
    replyTo: { email: contact.email, name: contact.nome },
    subject: `Contato pelo site do SaleFast: ${contact.nome}`,
    // Só texto: nada do que o visitante escreve vira HTML no e-mail.
    textContent: [
      `Nome: ${contact.nome}`,
      `E-mail: ${contact.email}`,
      `Empresa: ${contact.empresa || "não informada"}`,
      `Telefone: ${contact.telefone || "não informado"}`,
      "",
      contact.mensagem,
      "",
      "--",
      "Enviado pelo formulário de www.salefast.com.br. Responda este e-mail para falar com a pessoa."
    ].join("\n"),
    tags: ["site-salefast-contato"]
  };
}

export async function OPTIONS(request) {
  const origin = allowedOrigin(request);
  const response = reply(origin ? 204 : 403, null, origin);
  if (origin) {
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type");
    response.headers.set("Access-Control-Max-Age", "86400");
  }
  return response;
}

/** O site do SaleFast pergunta aqui se deve mostrar o botão "Enviar e-mail". */
export async function GET(request) {
  const origin = allowedOrigin(request);
  if (!origin) return reply(403, { erro: "origem" }, null);
  return reply(200, { disponivel: await isAvailable(Date.now()) }, origin);
}

export async function POST(request) {
  const origin = allowedOrigin(request);
  if (!origin) return reply(403, { erro: "origem" }, null);

  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) return reply(413, { erro: "tamanho" }, origin);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, { erro: "formato" }, origin);
  }

  // Campo invisível para pessoas e tempo mínimo de preenchimento: sinais de robô.
  // Respondemos com erro, e não com um falso sucesso, para nunca esconder uma mensagem perdida.
  if (data?.confirmacaoInterna || !(Number(data?.tempoMs) >= MIN_FILL_MS)) {
    return reply(400, { erro: "verificacao" }, origin);
  }

  const { contact, invalid } = readContact(data);
  if (invalid.length > 0) return reply(422, { erro: "campos", campos: invalid }, origin);

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.error("contato: BREVO_API_KEY não configurada");
    return reply(503, { erro: "indisponivel" }, origin);
  }

  const visitor =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "desconhecido";
  if (overLimit(visitor, Date.now())) return reply(429, { erro: "limite" }, origin);

  try {
    const sent = await fetch(BREVO_URL, {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(buildEmail(contact)),
      signal: AbortSignal.timeout(10_000)
    });
    if (!sent.ok) {
      // Só o status: a resposta e o pedido podem conter dados pessoais.
      console.error(`contato: a Brevo recusou o envio (HTTP ${sent.status})`);
      return reply(502, { erro: "envio" }, origin);
    }
  } catch (error) {
    console.error(`contato: falha ao chamar a Brevo (${error?.name ?? "erro"})`);
    return reply(502, { erro: "envio" }, origin);
  }

  return reply(200, { ok: true }, origin);
}
