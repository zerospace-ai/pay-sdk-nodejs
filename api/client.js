const { Signer } = require('./sign_pack');
const { DevNetEndpoint, resolveRequestPath } = require('./api_paths');
const { SIGN_TYPE_SHA256, composeParams, loadPrivateKeyFromBase64, signData, signDataSHA256 } = require('../rsa_utils/rsa_utils');

class Client {
  constructor(sdk, httpClient = null) {
    this.sdk = sdk;
    this.signer = new Signer(sdk);
    this.baseURL = (sdk && sdk.config && sdk.config.endpoint) ? sdk.config.endpoint : DevNetEndpoint;
    this.http = httpClient;
  }

  getHttpClient() {
    if (!this.http) {
      const axios = require('axios');
      const timeout = this.sdk && this.sdk.config && this.sdk.config.timeout ? this.sdk.config.timeout : 15000;
      this.http = axios.create({
        baseURL: this.baseURL,
        timeout,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return this.http;
  }

  async post(path, bodyObj) {
    const http = this.getHttpClient();
    const isV2 = this.sdk && typeof this.sdk.isV2 === 'function' ? this.sdk.isV2() : true;

    let headers;
    let body;
    if (isV2) {
      const reqPath = resolveRequestPath(this.baseURL, path);
      const packed = await this.signer.signPackV2('POST', reqPath, bodyObj);
      body = packed.body;
      headers = {
        key: this.sdk.getApiKey(),
        timestamp: packed.timestamp,
        nonce: packed.nonce,
        signVersion: '2', // without it the platform verifies the request as v1
        sign: packed.sign,
      };
      if (packed.clientSign) {
        headers.clientSign = packed.clientSign;
      }
    } else {
      const packed = await this.signer.signPack(bodyObj);
      body = packed.body;
      headers = {
        key: this.sdk.getApiKey(),
        timestamp: packed.timestamp,
        sign: packed.sign,
      };
      if (packed.clientSign) {
        headers.clientSign = packed.clientSign;
      }
    }

    // Keep the raw response text: verifyResponseSignature(rawBody) needs the original number format
    let rawBody;
    const transformResponse = (text) => {
      rawBody = text;
      try {
        return JSON.parse(text);
      } catch {
        return text;
      }
    };
    const resp = await http.post(path, body, { headers, transformResponse });
    return {
      data: resp.data,
      headers: resp.headers,
      rawBody: rawBody !== undefined ? rawBody : resp.data,
    };
  }

  async signClient(reqBody) {
    if (reqBody && reqBody.signType === SIGN_TYPE_SHA256) {
      const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
      return signDataSHA256(privateKey, composeParams(reqBody));
    }
    // During the transition period the platform still sends MD5withRSA callbacks without signType; reply the same way
    const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
    return signData(privateKey, composeParams(reqBody));
  }
}

module.exports = { Client };
