# CryptoPay nodejs SDK

![nodejs Version](https://img.shields.io/badge/nodejs-24+-blue.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Telegram](https://img.shields.io/badge/chat-Telegram-blue?logo=telegram)](https://t.me/ZeroSerivce)

## CryptoPay nodejs SDK へようこそ

CryptoPay nodejs SDK は、Node.js で実装されたプロフェッショナルな暗号通貨サービス SDK であり、ユーザー登録、ウォレット生成、入金コールバック通知、出金などの機能を提供します。
これは広く使用されており、安全で安定しており、簡単に拡張できることが証明されています。

## インストール

```bash
git clone https://github.com/zerospace-ai/pay-sdk-nodejs.git
```

> **注意:** コンパイルには nodejs 24+ が必要です。

## クイックスタート

### 1. 設定の準備

SDK を使用する前に、加盟店の認証情報と公開鍵/秘密鍵を含む `config.yaml` 設定ファイルを準備する必要があります。

```yaml
ApiKey: "your_api_key"
ApiSecret: "your_api_secret"
PlatformPubKey: "platform_public_key"
PlatformRiskPubKey: "platform_risk_public_key"
RsaPrivateKey: "your_rsa_private_key"
```

> **💡 ヒント:** 加盟店自身の RSA キーペア (`RsaPrivateKey`) の生成方法や、詳細な認証とセキュリティのメカニズムについては、[認証とセキュリティ (authentication.md)](./authentication.md) をお読みください。

### 2. SDK の初期化とリクエストの送信

以下は、SDK インスタンスを初期化し、「新規ユーザー作成」API を呼び出す方法を示す完全な例です。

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

## 重要な概念とナビゲーション

この SDK をより効果的に使用するために、残りのドキュメントを次の順序で読むことをお勧めします。

1. **[認証とセキュリティ (authentication.md)](./authentication.md)**: RSA キーペアの生成方法と、SDK とプラットフォーム間の署名検証メカニズムについて学習します。
2. **[API リファレンス (api-reference.md)](./api-reference.md)**: サポートされているすべての API エンドポイント (ウォレット作成、出金など) と Webhook 形式の詳細な手順が含まれています。
3. **[例とツール (examples.md)](./examples.md)**: より複雑なシナリオベースのコード例と、SDK 組み込みの CLI ツールの使用手順を確認します。
4. **[付録 (appendix.md)](./appendix.md)**: サポートされている ChainID、トークンタイプ、コントラクトアドレスなどの静的ディクショナリ情報。

## お問い合わせ

ご不明な点がございましたら、サービスプロバイダーにお問い合わせください。  
Telegram: [@ZeroSerivce](https://t.me/ZeroSerivce)