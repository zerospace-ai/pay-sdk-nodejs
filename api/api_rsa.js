const { composeParams, loadPrivateKeyFromBase64, signData, parsePublicKey, verifySignature } = require('../rsa_utils/rsa_utils');

class RSAApi {
  constructor(sdk) {
    this.sdk = sdk;
  }

  generateRSASignature(mapData) {
    const rawStr = composeParams(mapData);
    const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
    return signData(privateKey, rawStr);
  }

  verifyRSAsignature(mapData, sign) {
    const rawStr = composeParams(mapData);
    const publicKey = parsePublicKey(this.sdk.config.platformPubKey);
    return verifySignature(publicKey, rawStr, sign);
  }

  verifyRiskRSAsignature(mapData, sign) {
    const rawStr = composeParams(mapData);
    const publicKey = parsePublicKey(this.sdk.config.platformRiskPubKey);
    return verifySignature(publicKey, rawStr, sign);
  }
}

module.exports = { RSAApi };
