const { SDKConfig, newSDK } = require('./api/init_sdk');
const { Client } = require('./api/client');
const { RSAApi } = require('./api/api_rsa');
const paths = require('./api/api_paths');
const { parseCallbackParams } = require('./rsa_utils/rsa_utils');

class CryptoPaySDK {
  constructor(config) {
    this.sdk = newSDK(new SDKConfig(config));
    this.client = new Client(this.sdk, config && config.httpClient ? config.httpClient : null);
    this.rsa = new RSAApi(this.sdk);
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

  /**
   * Build cashier newOrder request payload, omitting empty/null/undefined optional fields.
   * Supports either an options object:
   *   { outOrderNo, outUserId, tokenId, quantity, notifyUrl, orderDetail }
   * or positional arguments:
   *   (outOrderNo, tokenId, quantity, notifyUrl = null, outUserId = null, orderDetail = null)
   */
  buildNewOrderPayload(outOrderNo, tokenId, quantity, notifyUrl = null, outUserId = null, orderDetail = null) {
    let opts;
    if (outOrderNo && typeof outOrderNo === 'object') {
      opts = outOrderNo;
    } else {
      opts = { outOrderNo, outUserId, tokenId, quantity, notifyUrl, orderDetail };
    }

    const reqBody = {
      outOrderNo: opts.outOrderNo,
      tokenId: typeof opts.tokenId === 'string' && /^\d+$/.test(opts.tokenId) ? Number(opts.tokenId) : opts.tokenId,
      quantity: opts.quantity,
    };

    if (opts.outUserId !== undefined && opts.outUserId !== null && opts.outUserId !== '') {
      reqBody.outUserId = opts.outUserId;
    }
    if (opts.notifyUrl !== undefined && opts.notifyUrl !== null && opts.notifyUrl !== '') {
      reqBody.notifyUrl = opts.notifyUrl;
    }
    if (opts.orderDetail !== undefined && opts.orderDetail !== null && opts.orderDetail !== '') {
      reqBody.orderDetail = opts.orderDetail;
    }

    return reqBody;
  }

  async newOrder(outOrderNo, tokenId, quantity, notifyUrl = null, outUserId = null, orderDetail = null) {
    const reqBody = this.buildNewOrderPayload(outOrderNo, tokenId, quantity, notifyUrl, outUserId, orderDetail);
    return this.client.post(paths.PathNewOrder, reqBody);
  }

  async getWalletBalance(address, contractAddress, chainId) {
    return this.client.post(paths.PathWalletBalance, {
      address,
      contractAddress,
      chainId,
    });
  }

  async walletBalance(address, contractAddress, chainId) {
    return this.getWalletBalance(address, contractAddress, chainId);
  }

  async signClient(reqBody) {
    return this.client.signClient(reqBody);
  }

  // Parse a raw callback body, form-urlencoded or JSON
  parseCallbackParams(body) {
    return parseCallbackParams(body);
  }

  // Pass the rawBody returned by the request methods
  verifyResponseSignature(rawBody) {
    return this.rsa.verifyResponseSignature(rawBody);
  }

  verifyCallbackSignature(params) {
    return this.rsa.verifyRSAsignature(params, params.sign, params.signType);
  }

  verifyRiskCallbackSignature(params) {
    return this.rsa.verifyRiskRSAsignature(params, params.sign, params.signType);
  }
}

module.exports = { CryptoPaySDK };
