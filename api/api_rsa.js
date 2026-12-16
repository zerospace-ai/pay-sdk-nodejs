const {
  SIGN_TYPE_SHA256,
  composeParams,
  composeCallbackParams,
  toResponseStringMap,
  parseJsonKeepNumbers,
  loadPrivateKeyFromBase64,
  signData,
  signDataSHA256,
  parsePublicKey,
  verifySignatureSHA256,
  verifySignatureBySignType,
} = require('../rsa_utils/rsa_utils');

class RSAApi {
  constructor(sdk) {
    this.sdk = sdk;
  }

  /**
   * @deprecated V1 MD5withRSA signing is deprecated; use generateRSASignatureSHA256 / generateRSASignatureMapSHA256 instead.
   */
  generateRSASignature(mapData) {
    process.emitWarning(
      'RSAApi.generateRSASignature (v1 MD5withRSA) is deprecated; use generateRSASignatureSHA256 instead.',
      { type: 'DeprecationWarning', code: 'DEP_CRYPTOPAY_V1' }
    );
    const rawStr = composeParams(mapData);
    const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
    return signData(privateKey, rawStr);
  }

  generateRSASignatureSHA256(rawStr) {
    const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
    return signDataSHA256(privateKey, rawStr);
  }

  generateRSASignatureMapSHA256(mapData) {
    return this.generateRSASignatureSHA256(composeParams(mapData));
  }

  verifyRSAsignature(mapData, sign, signType) {
    const resolvedType = signType !== undefined ? signType : mapData.signType;
    const rawStr = resolvedType === SIGN_TYPE_SHA256 || 'signType' in mapData
      ? composeCallbackParams(mapData)
      : composeParams(mapData);
    const publicKey = parsePublicKey(this.sdk.config.platformPubKey);
    return verifySignatureBySignType(publicKey, rawStr, sign, resolvedType);
  }

  verifyRawRSASignatureSHA256(rawStr, sign) {
    const publicKey = parsePublicKey(this.sdk.config.platformPubKey);
    return verifySignatureSHA256(publicKey, rawStr, sign);
  }

  verifyRiskRSAsignature(mapData, sign, signType) {
    const resolvedType = signType !== undefined ? signType : mapData.signType;
    const rawStr = resolvedType === SIGN_TYPE_SHA256 || 'signType' in mapData
      ? composeCallbackParams(mapData)
      : composeParams(mapData);
    const publicKey = parsePublicKey(this.sdk.config.platformRiskPubKey);
    return verifySignatureBySignType(publicKey, rawStr, sign, resolvedType);
  }

  verifyResponseSignature(rawBody) {
    let parsed = rawBody;
    if (Buffer.isBuffer(parsed)) {
      parsed = parseJsonKeepNumbers(parsed.toString('utf8'));
    } else if (typeof parsed === 'string') {
      parsed = parseJsonKeepNumbers(parsed);
    }
    if (!parsed || !parsed.sign) {
      throw new Error('missing response sign');
    }
    const mapObj = toResponseStringMap(parsed);
    const publicKey = parsePublicKey(this.sdk.config.platformPubKey);
    return verifySignatureBySignType(publicKey, composeParams(mapObj), parsed.sign, parsed.signType);
  }
}

module.exports = { RSAApi };
