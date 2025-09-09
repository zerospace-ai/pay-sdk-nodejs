const forge = require('node-forge');

function composeParams(params) {
  const keys = Object.keys(params).filter(k => k !== 'sign').sort();
  return keys.map(k => `${k}=${params[k]}`).join('&');
}

function toStringMap(obj) {
  if (Buffer.isBuffer(obj)) {
    obj = obj.toString('utf8');
  }
  if (typeof obj === 'string') {
    try { obj = JSON.parse(obj); } catch { return {}; }
  }
  const res = {};
  const walk = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return String(value);
    if (typeof value === 'number') return String(value);
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(walk).join('');
    if (typeof value === 'object') {
      return Object.keys(value).sort((a,b)=>a.toLowerCase().localeCompare(b.toLowerCase()))
        .map(k => walk(value[k])).join('');
    }
    return '';
  };
  for (const k of Object.keys(obj)) {
    res[k] = walk(obj[k]);
  }
  return res;
}

function loadPrivateKeyFromBase64(base64Str) {
  const der = forge.util.decode64(base64Str);
  const asn1 = forge.asn1.fromDer(der);
  const privateKey = forge.pki.privateKeyFromAsn1(asn1);
  return privateKey;
}

function signData(privateKey, data) {
  const md = forge.md.md5.create();
  md.update(data, 'utf8');
  const signature = privateKey.sign(md);
  return forge.util.encode64(signature);
}

function parsePublicKey(pubKeyBase64) {
  const der = forge.util.decode64(pubKeyBase64);
  const asn1 = forge.asn1.fromDer(der);
  const publicKey = forge.pki.publicKeyFromAsn1(asn1);
  return publicKey;
}

function verifySignature(publicKey, data, signatureBase64) {
  const md = forge.md.md5.create();
  md.update(data, 'utf8');
  const signature = forge.util.decode64(signatureBase64);
  const ok = publicKey.verify(md.digest().bytes(), signature);
  if (!ok) throw new Error('signature verification failed');
}

module.exports = {
  composeParams,
  toStringMap,
  loadPrivateKeyFromBase64,
  signData,
  parsePublicKey,
  verifySignature,
};
