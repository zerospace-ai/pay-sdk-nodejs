# 示例 📝

本文档提供了 CryptoPay nodejs SDK 的使用示例，包括 Demo 运行、密钥生成和回调处理。

## 1 SDK 实例对象 🛠️

### 1.1 所需配置 ⚙️

1. 注册您的业务名称并获取 `ApiKey` 和 `ApiSecret`；

2. 生成您自己的 `RSA` 密钥对；

3. 准备平台的 `RSA` 公钥；

### 1.2 创建签名对象 🔏

1. 添加配置文件 `config.yaml`。

```yaml
# 配置业务信息
ApiKey: ""
ApiSecret: ""
# 平台公钥
PlatformPubKey: ""
# 用于阻塞平台的公钥
PlatformRiskPubKey: ""
# 您自己的私钥
RsaPrivateKey: ""
```

2. 加载配置文件并创建 API 对象。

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

### 1.3 创建并签名请求数据。 ✍️

以用户创建为例。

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

### 1.4 填充并发起请求 🚀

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

### 1.5 验证解析返回数据 ✅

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

## 2. 调用命令 📞

### 2.1. 注册新用户 🆕

进入 SDK 的 pay_sdk_nodejs/ 目录，在其中的 config.yaml 文件里修改 UserOpenId 字段。

然后运行 node example/create_user.js 来在平台上注册一个新用户。

如果尝试注册一个已经注册过的 UserOpenId，将会返回错误。


### 2.2. 钱包注册 💼

进入 SDK 的 pay_sdk_nodejs/ 目录，在 config.yaml 文件中填写 UserOpenId 和 ChainID 字段。

然后运行 node example/create_wallet.js 来完成用户在平台上的钱包注册。

### 2.3. 获取充值地址 📍

进入 SDK 的 pay_sdk_nodejs/ 目录，在 config.yaml 文件中填写 UserOpenId 和 ChainIDs 字段。

然后运行 node example/get_wallet_addresses.js。

### 2.4. 提现 💸

进入 SDK 的 pay_sdk_nodejs/ 目录，在 config.yaml 文件中填写 UserOpenId、TokenId、Amount、AddressTo、SafeCheckCode 和 CallbackUrl 字段。

然后运行 node example/user_withdraw_by_open_id.js。
