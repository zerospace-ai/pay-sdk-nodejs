# Examples 📝

This document provides usage examples for the CryptoPay nodejs SDK, including Demo running, key generation, and callback handling.

## 1 SDK Instance Object 🛠️

### 1.1 Required Configuration ⚙️

1. Register your business name and obtain the `ApiKey` and `ApiSecret`;

2. Generate your own `RSA` key pair;

3. Prepare the platform's `RSA` public key;

### 1.2 Creating a Signature Object 🔏

1. Add a configuration file `config.yaml`.

```yaml
# Configure business information
ApiKey: ""
ApiSecret: ""
# Platform public key
PlatformPubKey: ""
# Public key for blocking the platform
PlatformRiskPubKey: ""
# Your own private key
RsaPrivateKey: ""
```

2. Load the configuration file and create the API object.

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


### 1.3 Create and sign the request data. ✍️

Let's use user creation as an example.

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

### 1.4 Filling in and Initiating the Request 🚀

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

### 1.5 Verify parsing return data ✅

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

## 2. Run commands 📞

### 2.1. Register a new user 🆕

Go into the **pay\_sdk\_nodejs/** directory of the SDK and modify the **UserOpenId** field in the **config.yaml** file.

Then run `node example/create_user.js` to register a new user on the platform.

If you attempt to register a **UserOpenId** that has already been registered, an error will be returned.

### 2.2. Wallet registration 💼

Go into the **pay\_sdk\_nodejs/** directory and specify the **UserOpenId** and **ChainID** fields in the **config.yaml** file.

Then run `node example/create_wallet.js` to complete the user's wallet registration on the platform.

### 2.3. Get deposit address 📍

Go into the **pay\_sdk\_nodejs/** directory and specify the **UserOpenId** and **ChainIDs** fields in the **config.yaml** file.

Then run `node example/get_wallet_addresses.js`.

### 2.4. Withdrawal 💸

Go into the **pay\_sdk\_nodejs/** directory and specify the **UserOpenId**, **TokenId**, **Amount**, **AddressTo**, **SafeCheckCode**, and **CallbackUrl** fields in the **config.yaml** file.

Then run `node example/user_withdraw_by_open_id.js`.
