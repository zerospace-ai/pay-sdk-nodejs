const { composeParams, toStringMap, loadPrivateKeyFromBase64, signData } = require('../rsa_utils/rsa_utils');
const crypto = require('crypto');

class Signer {
  constructor(sdk) {
    this.sdk = sdk;
  }

  generateMD5Sign(dataStr, timestamp) {
    const raw = this.sdk.config.apiSecret + dataStr + timestamp;
    return crypto.createHash('md5').update(raw, 'utf8').digest('hex');
  }

  async signPack(reqObj, customTimestamp) {
    const cleanObj = {};
    const mapData = {};
    for (const [k, v] of Object.entries(reqObj)) {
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

    // In Go, body is []byte JSON; for axios we send JSON string
    return { body: jStr, timestamp, sign, clientSign };
  }
}

module.exports = { Signer };
