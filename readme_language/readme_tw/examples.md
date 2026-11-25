# 示例代碼與工具

本文檔分為兩部分：
1. **場景化代碼示例：** 演示在實際代碼中如何處理 API 的調用與驗證。
2. **命令行工具指南：** 介紹如何使用 SDK 附帶的編譯後執行文件進行快速測試。

---

## 1. 場景化代碼示例

### 1.1 完整的 API 調用與響應驗證

以下代碼展示了如何利用 SDK 構建一個“創建用戶”請求，發送 HTTP 請求，並對平台返回的數據簽名進行安全驗證。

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

## 2. 命令行與示例運行指南

SDK 提供了快速測試各接口的示例腳本。

### 2.1 運行示例腳本

使用 Node.js 直接運行 `example/` 目錄下的各接口腳本：
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 準備配置文件

運行腳本前，請確保將配置好的 `config.yaml` 文件放置在項目根目錄中。

### 2.3 測試各接口命令

#### 註冊新用戶
1. 在 `config.yaml` 中修改 `UserOpenId` 字段。
2. 運行 `./create_user` (或雙擊 `create_user.exe`)。
3. 若該 OpenId 已註冊，工具將返回錯誤。

#### 錢包註冊
1. 在 `config.yaml` 中指定 `UserOpenId` 和 `ChainID`。
2. 運行 `node example/create_wallet.js`。

#### 獲取充值地址
1. 在 `config.yaml` 中指定 `UserOpenId` 和需要查詢的 `ChainIDs` (例如 "1,56")。
2. 運行 `node example/get_wallet_addresses.js`。

#### 申請提現
1. 在 `config.yaml` 中指定：
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (唯一的訂單防重碼)
   * `CallbackUrl`
2. 運行 `node example/user_withdraw_by_open_id.js`。

#### 創建收銀台訂單
1. 在 `config.yaml` 中指定 `OutOrderNo`, `OutUserId`（固定地址模式必填）, `TokenId`, `Quantity`, `NotifyUrl`, `OrderDetail`。
2. 運行 `node example/new_order.js`。

#### 查詢錢包餘額
1. 在 `config.yaml` 中指定 `WalletAddress`, `ContractAddress`, `WalletBalanceChainId`。
2. 運行 `node example/wallet_balance.js`。