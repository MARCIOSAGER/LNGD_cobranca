// ─── Z-API WhatsApp Client ───────────────────────────────────────
// Envia mensagens de texto e áudio via WhatsApp

function getBaseUrl(): string {
  const instance = process.env.ZAPI_INSTANCE_ID;
  const token = process.env.ZAPI_TOKEN;
  if (!instance || !token) {
    throw new Error("ZAPI_INSTANCE_ID e ZAPI_TOKEN são obrigatórios");
  }
  return `https://api.z-api.io/instances/${instance}/token/${token}`;
}

export async function sendTextMessage(phone: string, message: string) {
  const baseUrl = getBaseUrl();

  const response = await fetch(`${baseUrl}/send-text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, message }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Z-API send-text erro ${response.status}: ${error}`);
  }

  return response.json();
}

export async function sendAudioMessage(phone: string, audioBase64: string) {
  const baseUrl = getBaseUrl();

  const response = await fetch(`${baseUrl}/send-audio`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, audio: audioBase64 }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Z-API send-audio erro ${response.status}: ${error}`);
  }

  return response.json();
}

export async function sendAudioByUrl(phone: string, audioUrl: string) {
  const baseUrl = getBaseUrl();

  const response = await fetch(`${baseUrl}/send-audio`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, audio: audioUrl }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Z-API send-audio (URL) erro ${response.status}: ${error}`);
  }

  return response.json();
}

export async function getInstanceStatus() {
  const baseUrl = getBaseUrl();
  const response = await fetch(`${baseUrl}/status`);
  if (!response.ok) throw new Error(`Z-API status erro: ${response.status}`);
  return response.json();
}
