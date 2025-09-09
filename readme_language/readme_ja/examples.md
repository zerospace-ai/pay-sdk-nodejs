# 例 📝

このドキュメントは、CryptoPay nodejs SDKの使用例を提供します。Demoの実行、キーの生成、およびコールバックの処理を含みます。

## 1 SDKインスタンスオブジェクト 🛠️

### 1.1 必要な設定 ⚙️

1. ビジネス名を登録し、`ApiKey` と `ApiSecret` を取得します；

2. 独自の `RSA` キーペアを生成します；

3. プラットフォームの `RSA` 公開鍵を準備します；

### 1.2 署名オブジェクトの作成 🔏

1. 設定ファイル `config.yaml` を追加します。

```yaml
# ビジネス情報を設定
ApiKey: ""
ApiSecret: ""
# プラットフォーム公開鍵
PlatformPubKey: ""
# プラットフォームのブロック公開鍵
PlatformRiskPubKey: ""
# 独自の秘密鍵
RsaPrivateKey: ""
```

2. 設定ファイルをロードし、APIオブジェクトを作成します。

```js

    const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));
    const sdk = new CryptoPaySDK({
      apiKey: conf.ApiKey,
      apiSecret: conf.ApiSecret,
      platformPubKey: conf.PlatformPubKey,
      platformRiskPubKey: conf.PlatformRiskPubKey,
      rsaPrivateKey: conf.RsaPrivateKey,
    });

```

### 1.3 リクエストデータの作成と署名 ✍️

ユーザー作成を例にします。

```js

  async signPack(reqObj) {
    const mapData = {};
    for (const [k, v] of Object.entries(reqObj)) {
      mapData[k] = String(v ?? '');
    }

    const dataStr = composeParams(mapData);
    const timestamp = String(Date.now());
    const sign = this.generateMD5Sign(dataStr, timestamp);

    const jStr = JSON.stringify(reqObj);
    const reqMapObj = toStringMap(jStr);

    const privateKey = loadPrivateKeyFromBase64(this.sdk.config.rsaPrivateKey);
    const rawStr = composeParams(reqMapObj);
    const clientSign = signData(privateKey, rawStr);

    // In Go, body is []byte JSON; for axios we send JSON string
    return { body: jStr, timestamp, sign, clientSign };
  }
```

### 1.4 リクエストの入力と開始 🚀

```js

  async post(path, bodyObj) {
    const { body, timestamp, sign, clientSign } = await this.signer.signPack(bodyObj);
    const headers = {
      key: this.sdk.getApiKey(),
      timestamp,
      sign,
      clientSign,
    };
    const resp = await this.http.post(path, body, { headers });
    return { data: resp.data, headers: resp.headers };
  }
```

### 1.5 返却データの検証と解析 ✅

```js

  if (data && data.code === 1) {
      const rsa = new (require('../api/api_rsa').RSAApi)(sdk.sdk);
      const mapObj = require('../rsa_utils/rsa_utils').toStringMap(JSON.stringify(data));
      await rsa.verifyRSAsignature(mapObj, data.sign);
      console.log('VerifyRSAsignature success');
  } else {
      console.log('Skip RSA verify since code != 1');
  }
```

## 2. コマンドを実行 📞

### 2.1. 新規ユーザー登録 🆕

SDK の **pay\_sdk\_nodejs/** ディレクトリに移動し、**config.yaml** ファイルの **UserOpenId** フィールドを修正します。

その後、`node example/create_user.js` を実行してプラットフォームに新規ユーザーを登録します。

既に登録済みの **UserOpenId** を再登録しようとすると、エラーが返されます。

### 2.2. ウォレット登録 💼

**pay\_sdk\_nodejs/** ディレクトリに移動し、**config.yaml** ファイルに **UserOpenId** と **ChainID** を記入します。

その後、`node example/create_wallet.js` を実行してユーザーのウォレット登録を完了します。

### 2.3. 入金アドレスの取得 📍

**pay\_sdk\_nodejs/** ディレクトリに移動し、**config.yaml** ファイルに **UserOpenId** と **ChainIDs** を記入します。

その後、`node example/get_wallet_addresses.js` を実行します。

### 2.4. 出金 💸

**pay\_sdk\_nodejs/** ディレクトリに移動し、**config.yaml** ファイルに **UserOpenId**、**TokenId**、**Amount**、**AddressTo**、**SafeCheckCode**、**CallbackUrl** を記入します。

その後、`node example/user_withdraw_by_open_id.js` を実行します。
