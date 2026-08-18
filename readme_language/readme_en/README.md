# CryptoPay nodejs SDK

![nodejs Version](https://img.shields.io/badge/nodejs-24+-blue.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Telegram](https://img.shields.io/badge/chat-Telegram-blue?logo=telegram)](https://t.me/ZeroSerivce)

## Welcome to CryptoPay nodejs SDK

CryptoPay nodejs SDK is a professional cryptocurrency service SDK implemented in nodejs, providing features such as user registration, wallet generation, deposit callback notification, and withdrawal.
It has been widely used and proven to be secure, stable, and easily extensible.

## Installation

```bash
git clone https://github.com/zerospace-ai/pay-sdk-nodejs.git
```

> **Note:** Compilation requires nodejs 24+.

## Quick Start

### 1. Prepare Configuration

Before using the SDK, you need to prepare the `config.yaml` configuration file, which contains the merchant's authentication information and public/private keys:

```yaml
ApiKey: "your_api_key"
ApiSecret: "your_api_secret"
PlatformPubKey: "platform_public_key"
PlatformRiskPubKey: "platform_risk_public_key"
RsaPrivateKey: "your_rsa_private_key"
```

> **💡 Tip:** For details on how to generate the merchant's own RSA key pair (`RsaPrivateKey`) and the detailed authentication and security mechanisms, please read [Authentication and Security (authentication.md)](./authentication.md).

### 2. Initialize SDK and Send Request

Here is a complete example demonstrating how to initialize the SDK instance and call the "Create New User" API:

```javascript
const fs = require('fs');
const yaml = require('js-yaml');
const { CryptoPaySDK } = require('pay-sdk-nodejs');

(async () => {
  // 1. 加载配置 / Load configuration
  const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));
  
  // 2. 创建 SDK 实例 / Create SDK instance
  const sdk = new CryptoPaySDK({
    apiKey: conf.ApiKey,
    apiSecret: conf.ApiSecret,
    platformPubKey: conf.PlatformPubKey,
    platformRiskPubKey: conf.PlatformRiskPubKey,
    rsaPrivateKey: conf.RsaPrivateKey,
  });

  // 3. 调用 API：构建注册新用户请求 / Call API: Build the create new user request
  const openId = "PT00001"; // 用户的唯一标识符 / User's unique identifier
  try {
    const { data } = await sdk.createUser(openId);
    console.log("Request successful", data);
  } catch (err) {
    console.error("Request failed", err.message);
  }
})();
```

## Key Concepts and Navigation

To better use this SDK, we recommend reading the remaining documents in the following order:

1. **[Authentication and Security (authentication.md)](./authentication.md)**: Learn how to generate RSA key pairs and the signature verification mechanism between the SDK and the platform.
2. **[API Reference (api-reference.md)](./api-reference.md)**: Contains detailed instructions for all supported API endpoints (e.g., wallet creation, withdrawal) and callback notification formats.
3. **[Examples and Tools (examples.md)](./examples.md)**: View more complex scenario-based code examples and instructions on using the SDK's built-in CLI tools.
4. **[Appendix (appendix.md)](./appendix.md)**: Static dictionary information such as supported ChainIDs, token types, and contract addresses.

## Contact

If you have any questions, please contact the service provider:  
Telegram: [@ZeroSerivce](https://t.me/ZeroSerivce)
