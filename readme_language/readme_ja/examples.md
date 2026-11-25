# 例とツール

このドキュメントは 2 つの部分に分かれています。
1. **シナリオベースのコード例:** 実際のコードで API 呼び出しと検証を処理する方法を示します。
2. **CLI ツールガイド:** クイックテストのために SDK に含まれているコンパイル済み実行可能ファイルの使用方法について説明します。

---

## 1. シナリオベースのコード例

### 1.1 完全な API 呼び出しと応答の検証

次のコードは、SDK を使用して「ユーザー作成」リクエストを構築し、HTTP リクエストを送信し、プラットフォームから返されたデータの署名のセキュリティを検証する方法を示しています。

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

## 2. コマンドラインとサンプル実行ガイド

SDK には、各 API エンドポイントをすばやくテストするためのサンプルスクリプトが用意されています。

### 2.1 サンプルスクリプトの実行

Node.js を使用して `example/` ディレクトリ内のスクリプトを直接実行します。
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 設定ファイルの準備

スクリプトを実行する前に、設定済みの `config.yaml` ファイルがプロジェクトのルートディレクトリに配置されていることを確認してください。

### 2.3 エンドポイントコマンドのテスト

#### 新規ユーザーの登録
1. `config.yaml` の `UserOpenId` フィールドを変更します。
2. `node example/create_user.js` を実行します。
3. OpenId がすでに登録されている場合、ツールはエラーを返します。

#### ウォレットの登録
1. `config.yaml` で `UserOpenId` と `ChainID` を指定します。
2. `node example/create_wallet.js` を実行します。

#### 入金アドレスの取得
1. `config.yaml` で、`UserOpenId` とクエリする `ChainIDs` (例: "1,56") を指定します。
2. `node example/get_wallet_addresses.js` を実行します。

#### 出金の申請
1. `config.yaml` で次を指定します。
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (一意の注文重複防止コード)
   * `CallbackUrl`
2. `node example/user_withdraw_by_open_id.js` を実行します。

#### レジ注文の作成
1. `config.yaml` で `OutOrderNo`, `OutUserId`（固定アドレスモード時は必須）, `TokenId`, `Quantity`, `NotifyUrl`, `OrderDetail` を指定します。
2. `node example/new_order.js` を実行します。

#### ウォレット残高照会
1. `config.yaml` で `WalletAddress`, `ContractAddress`, `WalletBalanceChainId` を指定します。
2. `node example/wallet_balance.js` を実行します。