# Örnekler 📝

Bu belge, CryptoPay nodejs SDK'sı için kullanım örnekleri sağlar, Demo çalıştırma, anahtar üretimi ve geri arama işleme dahil.

## 1 SDK Örnek Nesnesi 🛠️

### 1.1 Gerekli Yapılandırma ⚙️

1. İşletme adınızı kaydedin ve `ApiKey` ve `ApiSecret` elde edin;

2. Kendi `RSA` anahtar çiftinizi üretin;

3. Platformun `RSA` genel anahtarını hazırlayın;

### 1.2 İmza Nesnesi Oluşturma 🔏

1. Bir yapılandırma dosyası `config.yaml` ekleyin.

```yaml
# İşletme bilgilerini yapılandırın
ApiKey: ""
ApiSecret: ""
# Platform genel anahtarı
PlatformPubKey: ""
# Platformu engellemek için genel anahtar
PlatformRiskPubKey: ""
# Kendi özel anahtarınız
RsaPrivateKey: ""
```

2. Yapılandırma dosyasını yükleyin ve API nesnesini oluşturun.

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

### 1.3 İstek Verilerini Oluşturma ve İmzalama ✍️

Kullanıcı oluşturmayı örnek olarak kullanalım.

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

### 1.4 İsteği Doldurma ve Başlatma 🚀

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

### 1.5 Dönüş Verilerini Doğrulama ve Ayrıştırma ✅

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

## 2. Komutları çalıştırın 📞

### 2.1. Yeni kullanıcı kaydı 🆕

SDK'nın **pay\_sdk\_nodejs/** dizinine gidin ve **config.yaml** dosyasında **UserOpenId** alanını değiştirin.

Sonra `node example/create_user.js` çalıştırarak platformda yeni bir kullanıcı kaydedin.

Zaten kayıtlı bir **UserOpenId** tekrar kaydedilmeye çalışılırsa hata döner.

### 2.2. Cüzdan kaydı 💼

**pay\_sdk\_nodejs/** dizinine gidin ve **config.yaml** dosyasında **UserOpenId** ve **ChainID** alanlarını belirtin.

Sonra `node example/create_wallet.js` çalıştırarak kullanıcının cüzdan kaydını tamamlayın.

### 2.3. Yatırım adresini alın 📍

**pay\_sdk\_nodejs/** dizinine gidin ve **config.yaml** dosyasında **UserOpenId** ve **ChainIDs** alanlarını belirtin.

Sonra `node example/get_wallet_addresses.js` çalıştırın.

### 2.4. Para çekme 💸

**pay\_sdk\_nodejs/** dizinine gidin ve **config.yaml** dosyasında **UserOpenId**, **TokenId**, **Amount**, **AddressTo**, **SafeCheckCode**, **CallbackUrl** alanlarını belirtin.

Sonra `node example/user_withdraw_by_open_id.js` çalıştırın.
