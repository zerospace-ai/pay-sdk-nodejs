# 範例 📝

本文件提供 CryptoPay nodejs SDK 的使用範例，包括 Demo 運行、金鑰生成和回調處理。

## 1 SDK 實例物件 🛠️

### 1.1 所需配置 ⚙️

1. 註冊您的業務名稱並獲取 `ApiKey` 和 `ApiSecret`；

2. 生成您自己的 `RSA` 金鑰對；

3. 準備平台的 `RSA` 公鑰；

### 1.2 創建簽名物件 🔏

1. 添加配置文件 `config.yaml`。

```yaml
# 配置業務信息
ApiKey: ""
ApiSecret: ""
# 平台公鑰
PlatformPubKey: ""
# 用於封鎖平台的公鑰
PlatformRiskPubKey: ""
# 您自己的私鑰
RsaPrivateKey: ""
```

2. 加載配置文件並創建 API 物件。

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

### 1.3 創建並簽名請求數據。 ✍️

讓我們以用戶創建為例。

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

### 1.4 填充並發起請求 🚀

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

### 1.5 驗證解析返回數據 ✅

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

## 2. 執行命令 📞

### 2.1. 註冊新使用者 🆕

進入 SDK 的 **pay\_sdk\_nodejs/** 目錄，在其中的 **config.yaml** 檔案裡修改 **UserOpenId** 欄位。

接著執行 `node example/create_user.js` 來在平台上註冊一個新使用者。

如果嘗試註冊已經註冊過的 **UserOpenId**，將會回傳錯誤。

### 2.2. 錢包註冊 💼

進入 SDK 的 **pay\_sdk\_nodejs/** 目錄，在 **config.yaml** 檔案中填寫 **UserOpenId** 和 **ChainID** 欄位。

接著執行 `node example/create_wallet.js` 來完成使用者在平台上的錢包註冊。

### 2.3. 取得充值地址 📍

進入 SDK 的 **pay\_sdk\_nodejs/** 目錄，在 **config.yaml** 檔案中填寫 **UserOpenId** 和 **ChainIDs** 欄位。

接著執行 `node example/get_wallet_addresses.js`。

### 2.4. 提現 💸

進入 SDK 的 **pay\_sdk\_nodejs/** 目錄，在 **config.yaml** 檔案中填寫 **UserOpenId**、**TokenId**、**Amount**、**AddressTo**、**SafeCheckCode** 和 **CallbackUrl** 欄位。

接著執行 `node example/user_withdraw_by_open_id.js`。
