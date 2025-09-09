const { SDKConfig, newSDK } = require('./api/init_sdk');
const { Client } = require('./api/client');
const paths = require('./api/api_paths');

class CryptoPaySDK {
  constructor(config) {
    this.sdk = newSDK(new SDKConfig(config));
    this.client = new Client(this.sdk);
  }

  async createUser(OpenId) {
    return this.client.post(paths.PathCreateUser, { OpenId });
  }

  async createWallet(OpenId, ChainID) {
    return this.client.post(paths.PathCreateWallet, { OpenId, ChainID });
  }

  async getWalletAddresses(OpenId, ChainIDs) {
    return this.client.post(paths.PathGetWalletAddresses, { OpenId, ChainIDs });
  }

  async userWithdrawByOpenID(OpenId, TokenId, Amount, AddressTo, CallBackUrl, SafeCheckCode) {
    return this.client.post(paths.PathUserWithdrawByOpenID, {
      OpenId,
      TokenId,
      Amount,
      AddressTo,
      CallBackUrl,
      SafeCheckCode,
    });
  }

   async signClient(reqBody) {
    return this.client.signClient(reqBody);
  }

}

module.exports = { CryptoPaySDK };
