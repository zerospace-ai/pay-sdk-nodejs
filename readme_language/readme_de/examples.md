# Beispiele und Tools

Dieses Dokument ist in zwei Teile gegliedert:
1. **Szenariobasierte Codebeispiele:** Demonstriert, wie API-Aufrufe und Verifizierungen im praktischen Code gehandhabt werden.
2. **CLI-Tools-Handbuch:** Erklärt, wie die mit dem SDK kompilierten ausführbaren Dateien für schnelle Tests verwendet werden.

---

## 1. Szenariobasierte Codebeispiele

### 1.1 Vollständiger API-Aufruf und Antwortverifizierung

Der folgende Code demonstriert, wie das SDK verwendet wird, um eine "Benutzer erstellen"-Anfrage (Create User) zu erstellen, die HTTP-Anfrage zu senden und die Sicherheit der Signatur der von der Plattform zurückgegebenen Daten zu überprüfen.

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

## 2. Befehlszeilen- und Beispielausführungs-Leitfaden

Das SDK bietet Beispielskripte zum schnellen Testen jedes API-Endpunkts.

### 2.1 Beispielskripte ausführen

Führen Sie die Skripte im Verzeichnis `example/` direkt mit Node.js aus:
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 Konfigurationsdatei vorbereiten

Stellen Sie vor dem Ausführen der Skripte sicher, dass sich die konfigurierte Datei `config.yaml` im Stammverzeichnis des Projekts befindet.

### 2.3 Endpunkt-Befehle testen

#### Neuen Benutzer registrieren
1. Ändern Sie das Feld `UserOpenId` in `config.yaml`.
2. Führen Sie `node example/create_user.js` aus.
3. Wenn die OpenId bereits registriert ist, gibt das Tool einen Fehler zurück.

#### Wallet-Registrierung
1. Geben Sie `UserOpenId` und `ChainID` in `config.yaml` an.
2. Führen Sie `node example/create_wallet.js` aus.

#### Einzahlungsadressen abrufen
1. Geben Sie `UserOpenId` und die abgefragten `ChainIDs` (z. B. "1,56") in `config.yaml` an.
2. Führen Sie `node example/get_wallet_addresses.js` aus.

#### Auszahlung beantragen
1. Geben Sie Folgendes in `config.yaml` an:
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (Eindeutiger Anti-Duplikations-Code für Bestellungen)
   * `CallbackUrl`
2. Führen Sie `node example/user_withdraw_by_open_id.js` aus.

#### Kassenbestellung erstellen
1. Geben Sie `OutOrderNo`, `OutUserId` (im festen Adressmodus erforderlich), `TokenId`, `Quantity`, `NotifyUrl` und `OrderDetail` in `config.yaml` an.
2. Führen Sie `node example/new_order.js` aus.

#### Wallet-Guthaben abfragen
1. Geben Sie `WalletAddress`, `ContractAddress` und `WalletBalanceChainId` in `config.yaml` an.
2. Führen Sie `node example/wallet_balance.js` aus.