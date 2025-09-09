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

  async signPack(reqObj) {
    const mapData = {};
    for (const [k, v] of Object.entries(reqObj)) {
      mapData[k] = String(v ?? '');
    }

    const dataStr = composeParams(mapData);
    const timestamp = String(Date.now());
    const sign = this.generateMD5Sign(dataStr, timestamp);

    const jStr = JSON.stringify(reqObj);
    const reqMapObj = toStringMap(jStr);

    const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
    const rawStr = composeParams(reqMapObj);
    const clientSign = signData(privateKey, rawStr);

    // In Go, body is []byte JSON; for axios we send JSON string
    return { body: jStr, timestamp, sign, clientSign };
  }
}

module.exports = { Signer };
