# 示例代码与工具

本文档分为两部分：
1. **场景化代码示例：** 演示在实际代码中如何处理 API 的调用与验证。
2. **命令行工具指南：** 介绍如何使用 SDK 附带的编译后执行文件进行快速测试。

---

## 1. 场景化代码示例

### 1.1 完整的 API 调用与响应验证

以下代码展示了如何利用 SDK 构建一个“创建用户”请求，发送 HTTP 请求，并对平台返回的数据签名进行安全验证。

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

## 2. 命令行与示例运行指南

SDK 提供了快速测试各接口的示例脚本。

### 2.1 运行示例脚本

使用 Node.js 直接运行 `example/` 目录下的各接口脚本：
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 准备配置文件

运行脚本前，请确保将配置好的 `config.yaml` 文件放置在项目根目录中。

### 2.3 测试各接口命令

#### 注册新用户
1. 在 `config.yaml` 中修改 `UserOpenId` 字段。
2. 运行 `node example/create_user.js`。
3. 若该 OpenId 已注册，工具将返回错误。

#### 钱包注册
1. 在 `config.yaml` 中指定 `UserOpenId` 和 `ChainID`。
2. 运行 `node example/create_wallet.js`。

#### 获取充值地址
1. 在 `config.yaml` 中指定 `UserOpenId` 和需要查询的 `ChainIDs` (例如 "1,56")。
2. 运行 `node example/get_wallet_addresses.js`。

#### 申请提现
1. 在 `config.yaml` 中指定：
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (唯一的订单防重码)
   * `CallbackUrl`
2. 运行 `node example/user_withdraw_by_open_id.js`。

#### 创建收银台订单
1. 在 `config.yaml` 中指定 `OutOrderNo`, `OutUserId`（固定地址模式必填）, `TokenId`, `Quantity`, `NotifyUrl`, `OrderDetail`。
2. 运行 `node example/new_order.js`。

#### 查询钱包余额
1. 在 `config.yaml` 中指定 `WalletAddress`, `ContractAddress`, `WalletBalanceChainId`。
2. 运行 `node example/wallet_balance.js`。