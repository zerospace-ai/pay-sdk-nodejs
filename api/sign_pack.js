const {
  composeParams,
  toStringMap,
  toRequestStringMap,
  loadPrivateKeyFromBase64,
  signData,
  signDataSHA256,
} = require('../rsa_utils/rsa_utils');
const crypto = require('crypto');

class Signer {
  constructor(sdk) {
    this.sdk = sdk;
  }

  generateNonce() {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * @deprecated V1 MD5 signing is deprecated; use generateHMACSHA256Sign / signPackV2 with signature v2 instead.
   */
  generateMD5Sign(dataStr, timestamp) {
    process.emitWarning(
      'Signer.generateMD5Sign (v1) is deprecated; use generateHMACSHA256Sign / signPackV2 instead.',
      { type: 'DeprecationWarning', code: 'DEP_CRYPTOPAY_V1' }
    );
    const raw = this.sdk.config.apiSecret + dataStr + timestamp;
    return crypto.createHash('md5').update(raw, 'utf8').digest('hex');
  }

  buildStringToSign(method, reqPath, timestamp, nonce, paramStr) {
    const cleanPath = String(reqPath || '').split('?')[0].split('#')[0];
    return `${String(method || '').toUpperCase()}\n${cleanPath}\n${timestamp}\n${nonce}\n${paramStr}`;
  }

  generateHMACSHA256Sign(stringToSign) {
    return crypto
      .createHmac('sha256', this.sdk.config.apiSecret)
      .update(stringToSign, 'utf8')
      .digest('hex');
  }

  /**
   * @deprecated V1 signing is deprecated; use signPackV2 with signature v2 instead.
   */
  async signPack(reqObj, customTimestamp) {
    process.emitWarning(
      'Signer.signPack (v1) is deprecated; use signPackV2 instead.',
      { type: 'DeprecationWarning', code: 'DEP_CRYPTOPAY_V1' }
    );
    const cleanObj = {};
    const mapData = {};
    for (const [k, v] of Object.entries(reqObj || {})) {
      if (v === undefined || v === null) continue;
      cleanObj[k] = v;
      mapData[k] = String(v);
    }

    const dataStr = composeParams(mapData);
    const timestamp = customTimestamp !== undefined && customTimestamp !== null
      ? String(customTimestamp)
      : String(Date.now());
    const sign = this.generateMD5Sign(dataStr, timestamp);

    const jStr = JSON.stringify(cleanObj);
    const reqMapObj = toStringMap(jStr);

    let clientSign = '';
    if (this.sdk.config.rsaPrivateKey) {
      const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
      const rawStr = composeParams(reqMapObj);
      clientSign = signData(privateKey, rawStr);
    }

    return { body: jStr, timestamp, sign, clientSign };
  }

  async signPackV2(method, reqPath, reqObj, customTimestamp, customNonce) {
    const cleanObj = {};
    for (const [k, v] of Object.entries(reqObj || {})) {
      if (v === undefined || v === null) continue;
      cleanObj[k] = v;
    }

    const jStr = JSON.stringify(cleanObj);
    const reqMap = toRequestStringMap(jStr);
    const paramStr = composeParams(reqMap);
    const timestamp = customTimestamp !== undefined && customTimestamp !== null
      ? String(customTimestamp)
      : String(Date.now());
    const nonce = customNonce !== undefined && customNonce !== null
      ? String(customNonce)
      : this.generateNonce();

    const stringToSign = this.buildStringToSign(method, reqPath, timestamp, nonce, paramStr);
    const sign = this.generateHMACSHA256Sign(stringToSign);

    let clientSign = '';
    if (this.sdk.config.rsaPrivateKey) {
      const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
      clientSign = signDataSHA256(privateKey, stringToSign);
    }

    return { body: jStr, timestamp, nonce, sign, clientSign };
  }
}

module.exports = { Signer };
