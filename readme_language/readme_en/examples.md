# Examples and Tools

This document is divided into two parts:
1. **Scenario-Based Code Examples:** Demonstrates how to handle API calls and verification in practical code.
2. **CLI Tools Guide:** Explains how to use the compiled executable files included with the SDK for quick testing.

---

## 1. Scenario-Based Code Examples

### 1.1 Complete API Call and Response Verification

The following code demonstrates how to use the SDK to build a "Create User" request, send the HTTP request, and verify the security of the signature of the data returned by the platform.

```javascript
const fs = require('fs');
const yaml = require('js-yaml');
const { CryptoPaySDK } = require('pay-sdk-nodejs');

(async () => {
  // 1. 初始化 SDK / Initialize SDK
  const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));
  const sdk = new CryptoPaySDK({
    apiKey: conf.ApiKey,
    apiSecret: conf.ApiSecret,
    platformPubKey: conf.PlatformPubKey,
    platformRiskPubKey: conf.PlatformRiskPubKey,
    rsaPrivateKey: conf.RsaPrivateKey,
  });

  // 2. 生成请求参数和签名 Header / Generate request
  const openId = "HASH1756194148";

  // 3. 发送请求并自动验证响应签名 / Send request and verify response signature automatically
  try {
    const { data } = await sdk.createUser(openId);
    
    // 验证签名 / Verify signature
    if (data && data.code === 1) {
      const { RSAApi } = require('./api/api_rsa');
      const rsa = new RSAApi(sdk.sdk);
      const { toStringMap } = require('./rsa_utils/rsa_utils');
      const mapObj = toStringMap(JSON.stringify(data));
      await rsa.verifyRSAsignature(mapObj, data.sign);
      console.log("✅ 验证通过！/ Verified! OpenId:", data.data.OpenId);
    }
  } catch (err) {
    console.error("请求失败 / Request failed:", err.message);
  }
})();
```


---

## 2. CLI Examples Usage Guide

The SDK provides example scripts for quickly testing each API endpoint.

### 2.1 Run Example Scripts

Run the example scripts under the `example/` directory directly using Node.js:
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 Prepare Configuration File

Before running the scripts, ensure that the configured `config.yaml` file is placed in the project root directory.

### 2.3 Testing Endpoint Commands

#### Register New User
1. Modify the `UserOpenId` field in `config.yaml`.
2. Run `node example/create_user.js`.
3. If the OpenId is already registered, the tool will return an error.

#### Wallet Registration
1. Specify `UserOpenId` and `ChainID` in `config.yaml`.
2. Run `node example/create_wallet.js`.

#### Get Deposit Addresses
1. Specify `UserOpenId` and the queried `ChainIDs` (e.g., "1,56") in `config.yaml`.
2. Run `node example/get_wallet_addresses.js`.

#### Apply for Withdrawal
1. Specify the following in `config.yaml`:
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (Unique order anti-duplication code)
   * `CallbackUrl`
2. Run `node example/user_withdraw_by_open_id.js`.

#### Create Cashier Order
1. Specify `OutOrderNo`, `OutUserId` (required in fixed-address mode), `TokenId`, `Quantity`, `NotifyUrl`, and `OrderDetail` in `config.yaml`.
2. Run `node example/new_order.js`.

#### Query Wallet Balance
1. Specify `WalletAddress`, `ContractAddress`, and `WalletBalanceChainId` in `config.yaml`.
2. Run `node example/wallet_balance.js`.
