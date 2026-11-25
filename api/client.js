const axios = require('axios');
const { Signer } = require('./sign_pack');
const { DevNetEndpoint } = require('./api_paths');

class Client {
  constructor(sdk) {
    this.sdk = sdk;
    this.signer = new Signer(sdk);
    const timeout = sdk && sdk.config && sdk.config.timeout ? sdk.config.timeout : 15000;
    this.http = axios.create({ baseURL: DevNetEndpoint, timeout, headers: { 'Content-Type': 'application/json' } });
  }

  async post(path, bodyObj) {
    const { body, timestamp, sign, clientSign } = await this.signer.signPack(bodyObj);
    const headers = {
      key: this.sdk.getApiKey(),
      timestamp,
      sign,
    };
    if (clientSign) {
      headers.clientSign = clientSign;
    }
    const resp = await this.http.post(path, body, { headers });
    return { data: resp.data, headers: resp.headers };
  }

  async signClient(reqBody) {
    const { body, timestamp, sign, clientSign } = await this.signer.signPack(reqBody);
  
    return clientSign
  }
}

module.exports = { Client };
