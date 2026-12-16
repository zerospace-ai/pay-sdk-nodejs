const crypto = require('crypto');

/** @deprecated V1 MD5withRSA is deprecated; use SIGN_TYPE_SHA256 instead. */
const SIGN_TYPE_MD5 = 'MD5withRSA';
const SIGN_TYPE_SHA256 = 'SHA256withRSA';

function composeParams(params) {
  const keys = Object.keys(params)
    .filter((k) => k !== 'sign' && params[k] !== null && params[k] !== undefined)
    .sort();
  return keys.map((k) => `${k}=${params[k]}`).join('&');
}

function composeCallbackParams(params) {
  const keys = Object.keys(params)
    .filter((k) => k !== 'sign')
    .sort();
  return keys.map((k) => `${k}=${params[k] === null || params[k] === undefined ? '' : params[k]}`).join('&');
}

function walkValue(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(walkValue).join('');
  if (typeof value === 'object') {
    return Object.keys(value)
      .sort((a, b) => {
        const x = a.toLowerCase();
        const y = b.toLowerCase();
        return x < y ? -1 : x > y ? 1 : 0;
      })
      .map((k) => walkValue(value[k]))
      .join('');
  }
  return '';
}

// JSON string literal | JSON number
const JSON_STRING_OR_NUMBER = /"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

// JSON.parse that keeps numbers as their original text (1.0 stays "1.0", big integers keep
// every digit), because signatures are computed over that text.
function parseJsonKeepNumbers(text) {
  JSON.parse(text); // reject invalid JSON before rewriting it
  return JSON.parse(text.replace(JSON_STRING_OR_NUMBER, (m) => (m[0] === '"' ? m : `"${m}"`)));
}

// Parse a callback body (JSON object or application/x-www-form-urlencoded) into string params.
// Accepts the raw body (Buffer / string, preferred) or an already parsed object.
function parseCallbackParams(body) {
  if (body && typeof body === 'object' && !Buffer.isBuffer(body)) {
    return toStringMap(body);
  }
  const text = String(body === undefined || body === null ? '' : body).trim();
  if (!text) {
    throw new Error('empty callback body');
  }
  if (text.startsWith('{')) {
    return toStringMap(parseJsonKeepNumbers(text));
  }
  return Object.fromEntries(new URLSearchParams(text));
}

function parseJsonObject(obj) {
  if (Buffer.isBuffer(obj)) {
    obj = obj.toString('utf8');
  }
  if (typeof obj === 'string') {
    try {
      obj = parseJsonKeepNumbers(obj);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return null;
  }
  return obj;
}

function toStringMap(obj) {
  const parsed = parseJsonObject(obj);
  if (!parsed) return {};
  const res = {};
  for (const k of Object.keys(parsed)) {
    res[k] = walkValue(parsed[k]);
  }
  return res;
}

function toRequestStringMap(obj) {
  const parsed = parseJsonObject(obj);
  if (!parsed) return {};
  const res = {};
  for (const k of Object.keys(parsed)) {
    if (k === 'sign' || parsed[k] === null || parsed[k] === undefined) continue;
    res[k] = walkValue(parsed[k]);
  }
  return res;
}

function toResponseStringMap(obj) {
  const parsed = parseJsonObject(obj);
  if (!parsed) return {};
  const res = {};
  for (const k of ['code', 'msg', 'data', 'timestamp', 'signType']) {
    if (!(k in parsed)) continue;
    if ((k === 'data' || k === 'signType') && (parsed[k] === null || parsed[k] === undefined)) {
      continue;
    }
    res[k] = walkValue(parsed[k]);
  }
  return res;
}

function decodePemOrBase64(raw) {
  const trimmed = String(raw || '').trim();
  if (trimmed.includes('-----BEGIN')) {
    return trimmed;
  }
  return Buffer.from(trimmed, 'base64');
}

function loadPrivateKeyFromBase64(base64Str) {
  const keyInput = decodePemOrBase64(base64Str);
  if (typeof keyInput === 'string') {
    return crypto.createPrivateKey({ key: keyInput, format: 'pem' });
  }
  try {
    return crypto.createPrivateKey({ key: keyInput, format: 'der', type: 'pkcs8' });
  } catch {
    return crypto.createPrivateKey({ key: keyInput, format: 'der', type: 'pkcs1' });
  }
}

/**
 * @deprecated V1 MD5withRSA signing is deprecated; use signDataSHA256 instead.
 */
function signData(privateKey, data) {
  const signer = crypto.createSign('RSA-MD5');
  signer.update(data, 'utf8');
  signer.end();
  return signer.sign(privateKey, 'base64');
}

function signDataSHA256(privateKey, data) {
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(data, 'utf8');
  signer.end();
  return signer.sign(privateKey, 'base64');
}

function parsePublicKey(pubKeyBase64) {
  const keyInput = decodePemOrBase64(pubKeyBase64);
  if (typeof keyInput === 'string') {
    return crypto.createPublicKey({ key: keyInput, format: 'pem' });
  }
  return crypto.createPublicKey({ key: keyInput, format: 'der', type: 'spki' });
}

/**
 * @deprecated V1 MD5withRSA verification is deprecated; use verifySignatureSHA256 or verifySignatureBySignType instead.
 */
function verifySignature(publicKey, data, signatureBase64) {
  const verifier = crypto.createVerify('RSA-MD5');
  verifier.update(data, 'utf8');
  verifier.end();
  const ok = verifier.verify(publicKey, String(signatureBase64 || '').trim(), 'base64');
  if (!ok) throw new Error('signature verification failed');
}

function verifySignatureSHA256(publicKey, data, signatureBase64) {
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(data, 'utf8');
  verifier.end();
  const ok = verifier.verify(publicKey, String(signatureBase64 || '').trim(), 'base64');
  if (!ok) throw new Error('signature verification failed');
}

function verifySignatureBySignType(publicKey, data, signatureBase64, signType) {
  if (signType === SIGN_TYPE_SHA256) {
    return verifySignatureSHA256(publicKey, data, signatureBase64);
  }
  return verifySignature(publicKey, data, signatureBase64);
}

module.exports = {
  SIGN_TYPE_MD5,
  SIGN_TYPE_SHA256,
  composeParams,
  composeCallbackParams,
  parseJsonKeepNumbers,
  parseCallbackParams,
  toStringMap,
  toRequestStringMap,
  toResponseStringMap,
  loadPrivateKeyFromBase64,
  signData,
  signDataSHA256,
  parsePublicKey,
  verifySignature,
  verifySignatureSHA256,
  verifySignatureBySignType,
};
