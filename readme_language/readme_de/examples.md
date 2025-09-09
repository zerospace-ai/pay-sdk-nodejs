# Beispiele 📝

Dieses Dokument bietet Nutzungsbeispiele für das CryptoPay nodejs SDK, einschließlich Demo-Ausführung, Schlüsselerzeugung und Callback-Handhabung.

## 1 SDK-Instanzobjekt 🛠️

### 1.1 Erforderliche Konfiguration ⚙️

1. Registrieren Sie Ihren Geschäftsnamen und erhalten Sie den `ApiKey` und `ApiSecret`;

2. Generieren Sie Ihr eigenes `RSA`-Schlüsselpaar;

3. Bereiten Sie den `RSA`-öffentlichen Schlüssel der Plattform vor;

### 1.2 Erstellen eines Signaturobjekts 🔏

1. Fügen Sie eine Konfigurationsdatei `config.yaml` hinzu.

```yaml
# Konfigurieren Sie Geschäftsinformationen
ApiKey: ""
ApiSecret: ""
# Plattform-öffentlicher Schlüssel
PlatformPubKey: ""
# Öffentlicher Schlüssel zum Blockieren der Plattform
PlatformRiskPubKey: ""
# Ihr eigener privater Schlüssel
RsaPrivateKey: ""
```

2. Laden Sie die Konfigurationsdatei und erstellen Sie das API-Objekt.
    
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

### 1.3 Erstellen und Signieren der Anfragedaten. ✍️

Nehmen wir die Benutzererstellung als Beispiel.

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

### 1.4 Ausfüllen und Initiieren der Anfrage 🚀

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

### 1.5 Überprüfen und Parsen der Rückgabedaten ✅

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

## 2. Befehle ausführen 📞

### 2.1. Neuen Benutzer registrieren 🆕

Gehen Sie in das Verzeichnis **pay\_sdk\_nodejs/** des SDK und ändern Sie im **config.yaml**-File das Feld **UserOpenId**.

Führen Sie anschließend `node example/create_user.js` aus, um einen neuen Benutzer auf der Plattform zu registrieren.

Wenn Sie versuchen, eine bereits registrierte **UserOpenId** erneut zu registrieren, wird ein Fehler zurückgegeben.

### 2.2. Wallet-Registrierung 💼

Gehen Sie in das Verzeichnis **pay\_sdk\_nodejs/** und tragen Sie in der **config.yaml**-Datei die Felder **UserOpenId** und **ChainID** ein.

Führen Sie anschließend `node example/create_wallet.js` aus, um die Wallet-Registrierung des Benutzers auf der Plattform abzuschließen.

### 2.3. Einzahlungsadresse abrufen 📍

Gehen Sie in das Verzeichnis **pay\_sdk\_nodejs/** und tragen Sie in der **config.yaml**-Datei die Felder **UserOpenId** und **ChainIDs** ein.

Führen Sie anschließend `node example/get_wallet_addresses.js` aus.

### 2.4. Auszahlung 💸

Gehen Sie in das Verzeichnis **pay\_sdk\_nodejs/** und tragen Sie in der **config.yaml**-Datei die Felder **UserOpenId**, **TokenId**, **Amount**, **AddressTo**, **SafeCheckCode** und **CallbackUrl** ein.

Führen Sie anschließend `node example/user_withdraw_by_open_id.js` aus.
