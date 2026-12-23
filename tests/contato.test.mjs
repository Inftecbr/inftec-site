import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { GET, OPTIONS, POST, resetState } from "../api/contato.mjs";

const SITE = "https://www.salefast.com.br";
const valid = {
  nome: "Ana Souza",
  email: "ana@example.com",
  empresa: "Imobiliária Exemplo",
  telefone: "",
  mensagem: "Quero conhecer.\nPodem ligar?",
  confirmacaoInterna: "",
  tempoMs: 9000
};
const realFetch = globalThis.fetch;
const realError = console.error;
let calls;
let logs;

function call(body, { origin = SITE, ip = "203.0.113.1" } = {}) {
  return POST(
    new Request("https://inftec.com.br/api/contato", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin, "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body)
    })
  );
}

beforeEach(() => {
  resetState();
  calls = [];
  logs = [];
  process.env.BREVO_API_KEY = "chave-de-teste";
  delete process.env.VERCEL_ENV;
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return new Response("{}", { status: 201 });
  };
  console.error = (message) => logs.push(message);
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

test("envia para o endereço fixo e responde para o visitante", async () => {
  const response = await call({ ...valid, to: "outro@example.com" });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), SITE);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.brevo.com/v3/smtp/email");
  assert.deepEqual(calls[0].body.to.map((t) => t.email), ["contato@inftec.com.br"]);
  assert.deepEqual(calls[0].body.replyTo, { email: "ana@example.com", name: "Ana Souza" });
  assert.match(calls[0].body.textContent, /Quero conhecer\.\nPodem ligar\?/);
  assert.equal(calls[0].body.htmlContent, undefined);
});

test("quebra de linha no nome não chega ao assunto", async () => {
  await call({ ...valid, nome: "Ana\r\nBcc: x@example.com" });
  assert.doesNotMatch(calls[0].body.subject, /[\r\n]/);
});

test("recusa outros sites", async () => {
  assert.equal((await call(valid, { origin: "https://malicioso.example" })).status, 403);
  process.env.VERCEL_ENV = "production";
  assert.equal((await call(valid, { origin: "http://localhost:5173" })).status, 403);
  assert.equal(calls.length, 0);
});

test("aponta os campos inválidos", async () => {
  const response = await call({ ...valid, nome: " ", email: "ana@", mensagem: "x".repeat(4001) });
  assert.equal(response.status, 422);
  assert.deepEqual((await response.json()).campos.sort(), ["email", "mensagem", "nome"]);
  assert.equal(calls.length, 0);
});

test("recusa robôs, corpo grande e corpo que não é JSON", async () => {
  assert.equal((await call({ ...valid, confirmacaoInterna: "x" })).status, 400);
  assert.equal((await call({ ...valid, tempoMs: 100 })).status, 400);
  assert.equal((await call({ ...valid, tempoMs: undefined })).status, 400);
  assert.equal((await call("null")).status, 400);
  assert.equal((await call("{")).status, 400);
  assert.equal((await call({ ...valid, extra: "x".repeat(21000) })).status, 413);
  assert.equal(calls.length, 0);
});

test("limita envios seguidos do mesmo visitante", async () => {
  for (let i = 0; i < 5; i += 1) assert.equal((await call(valid)).status, 200);
  assert.equal((await call(valid)).status, 429);
  assert.equal((await call(valid, { ip: "203.0.113.2" })).status, 200);
});

test("falha da Brevo vira erro, sem dado pessoal no log", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ message: "ana@example.com" }), { status: 401 });
  assert.equal((await call(valid)).status, 502);
  globalThis.fetch = async () => {
    throw new Error("ana@example.com");
  };
  assert.equal((await call(valid)).status, 502);
  assert.equal(logs.length, 2);
  assert.doesNotMatch(logs.join(), /ana|chave-de-teste/i);
});

test("sem chave configurada avisa que está indisponível", async () => {
  delete process.env.BREVO_API_KEY;
  assert.equal((await call(valid)).status, 503);
});

test("responde à consulta prévia do navegador", async () => {
  const preflight = (origin) =>
    OPTIONS(new Request("https://inftec.com.br/api/contato", { method: "OPTIONS", headers: { Origin: origin } }));
  const ok = await preflight(SITE);
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get("access-control-allow-headers"), "Content-Type");
  assert.equal((await preflight("https://malicioso.example")).status, 403);
});

const ask = (origin = SITE) =>
  GET(new Request("https://inftec.com.br/api/contato", { headers: { Origin: origin } }));

test("diz que está disponível só quando a Brevo aceita a chave, sem consultar a cada visita", async () => {
  let checks = 0;
  globalThis.fetch = async (url) => {
    checks += 1;
    assert.equal(url, "https://api.brevo.com/v3/account");
    return new Response(JSON.stringify({ email: "conta@example.com" }), { status: 200 });
  };
  const response = await ask();
  assert.equal(response.headers.get("access-control-allow-origin"), SITE);
  assert.deepEqual(await response.json(), { disponivel: true });
  await ask();
  assert.equal(checks, 1);
  assert.equal((await ask("https://malicioso.example")).status, 403);
});

test("diz que está indisponível sem chave, com chave recusada ou sem conexão", async () => {
  const states = [
    async () => new Response("{}", { status: 401 }),
    async () => {
      throw new Error("rede");
    }
  ];
  for (const state of states) {
    resetState();
    globalThis.fetch = state;
    assert.deepEqual(await (await ask()).json(), { disponivel: false });
  }
  delete process.env.BREVO_API_KEY;
  resetState();
  assert.deepEqual(await (await ask()).json(), { disponivel: false });
});
