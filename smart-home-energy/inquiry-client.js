import { submissionData } from './model.js?v=1220b';
// Keep only fingerprints and random keys in this tab, never the submitted text.
// A newer version must not displace a pending retry after a lost response.
const retryKeys = new Map();
const maxRecentVersions = 8;
async function keyFor(endpoint, data, dataNoticeVersion) {
  const bytes = new TextEncoder().encode(JSON.stringify({ endpoint, data, dataNoticeVersion }));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const fingerprint = Array.from(new Uint8Array(digest)).join('.');
  const key = retryKeys.get(fingerprint) ?? crypto.randomUUID();
  retryKeys.delete(fingerprint);
  retryKeys.set(fingerprint, key);
  if (retryKeys.size > maxRecentVersions) retryKeys.delete(retryKeys.keys().next().value);
  return key;
}

const local = url => ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
export function endpointFor(config) {
  if (!config.enabled || !config.endpoint || !config.dataNoticeVersion) throw new Error('Wysyłanie zapytań nie jest jeszcze uruchomione. Skopiuj konfigurację lub zadzwoń do AMPOWER.');
  const url = new URL(config.endpoint);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local(url))) throw new Error('Odbiornik zapytań wymaga bezpiecznego połączenia.');
  if (url.username || url.password || url.search || url.hash) throw new Error('Nieprawidłowa konfiguracja odbiornika.');
  return url.href;
}
export async function isAvailable(config) {
  try {
    const response = await fetch(new URL('/ready', endpointFor(config)), {
      credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(6000)
    });
    return response.ok && (await response.json()).ready === true;
  } catch { return false; }
}
// Both the deployed and local API return an AMP UUID v4 and an ISO UTC timestamp.
function validReceipt(receipt) {
  if (receipt?.accepted !== true || typeof receipt.inquiryId !== 'string' ||
      !/^AMP-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(receipt.inquiryId) ||
      typeof receipt.receivedAt !== 'string') return false;
  const time = Date.parse(receipt.receivedAt);
  return Number.isFinite(time) && new Date(time).toISOString() === receipt.receivedAt;
}
function uncertainReceipt() {
  return Object.assign(new Error('Nie udało się potwierdzić odbioru. Zapis mógł się udać. Nie odświeżaj strony. Ponów bez zmiany danych w tej karcie. Po odświeżeniu możesz otrzymać drugi numer.'), { uncertain: true });
}
export async function sendInquiry(raw, config, transport = fetch) {
  const endpoint = endpointFor(config);
  const data = submissionData(raw);
  let requestId;
  try {
    requestId = await keyFor(endpoint, data, config.dataNoticeVersion);
  } catch {
    throw new Error('Nie udało się przygotować zapytania. Dane nie zostały wysłane.');
  }
  try {
    const response = await transport(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId }, credentials: 'omit', referrerPolicy: 'no-referrer',
      body: JSON.stringify({ data, dataNoticeVersion: config.dataNoticeVersion, website: raw.website || '', token: '' }), signal: AbortSignal.timeout(15000) });
    const receipt = await response.json().catch(() => null);
    if (response.status === 503) throw Object.assign(new Error('Wysyłka online jest chwilowo niedostępna. Sprawdź dostępność za kilka minut.'), { unavailable: true });
    if (response.status >= 500) throw uncertainReceipt();
    if (!response.ok) throw new Error(response.status === 429 ? 'Zbyt wiele prób. Poczekaj i spróbuj ponownie.' : 'Odbiornik nie przyjął zapytania. Sprawdź dane i spróbuj ponownie.');
    if (!validReceipt(receipt)) throw uncertainReceipt();
    return receipt;
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError' || error instanceof TypeError) throw uncertainReceipt();
    throw error;
  }
}
