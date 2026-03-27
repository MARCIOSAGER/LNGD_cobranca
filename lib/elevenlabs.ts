// ─── ElevenLabs Voice Client ─────────────────────────────────────
// Gera áudio TTS com a voz clonada do Pastor Esteban

const ELEVENLABS_API = "https://api.elevenlabs.io/v1";

export async function generateSpeech(text: string): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;

  if (!apiKey || !voiceId) {
    throw new Error("ELEVENLABS_API_KEY e ELEVENLABS_VOICE_ID são obrigatórios");
  }

  const response = await fetch(`${ELEVENLABS_API}/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "xi-api-key": apiKey,
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.3,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`ElevenLabs erro ${response.status}: ${error}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function listVoices() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error("ELEVENLABS_API_KEY é obrigatório");

  const response = await fetch(`${ELEVENLABS_API}/voices`, {
    headers: { "xi-api-key": apiKey },
  });

  if (!response.ok) throw new Error(`Erro ao listar vozes: ${response.status}`);
  return response.json();
}
