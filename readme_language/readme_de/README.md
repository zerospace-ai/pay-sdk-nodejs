# CryptoPay nodejs SDK

![nodejs Version](https://img.shields.io/badge/nodejs-24+-blue.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Telegram](https://img.shields.io/badge/chat-Telegram-blue?logo=telegram)](https://t.me/ZeroSerivce)

## Willkommen beim CryptoPay nodejs SDK

Das CryptoPay nodejs SDK ist ein professionelles Kryptowährungs-Service-SDK, das in Node.js implementiert ist. Es bietet Funktionen wie Benutzerregistrierung, Wallet-Erstellung, Einzahlungs-Rückrufbenachrichtigungen und Auszahlungen.
Es ist weit verbreitet und hat sich als sicher, stabil und leicht erweiterbar erwiesen.

## Installation

```bash
git clone https://github.com/zerospace-ai/pay-sdk-nodejs.git
```

> **Hinweis:** Die Kompilierung erfordert nodejs 24+.

## Schnellstart

### 1. Konfiguration vorbereiten

Bevor Sie das SDK verwenden, müssen Sie die Konfigurationsdatei `config.yaml` vorbereiten, die die Authentifizierungsinformationen des Händlers und die öffentlichen/privaten Schlüssel enthält:

```yaml
ApiKey: "your_api_key"
ApiSecret: "your_api_secret"
PlatformPubKey: "platform_public_key"
PlatformRiskPubKey: "platform_risk_public_key"
RsaPrivateKey: "your_rsa_private_key"
```

> **💡 Tipp:** Für Details zur Generierung des eigenen RSA-Schlüsselpaars (`RsaPrivateKey`) und zu den detaillierten Authentifizierungs- und Sicherheitsmechanismen lesen Sie bitte [Authentifizierung und Sicherheit (authentication.md)](./authentication.md).

### 2. SDK initialisieren und Anfrage senden

Hier ist ein vollständiges Beispiel, das zeigt, wie die SDK-Instanz initialisiert und die API "Neuen Benutzer erstellen" aufgerufen wird:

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

## Wichtige Konzepte und Navigation

Um dieses SDK optimal nutzen zu können, empfehlen wir, die restlichen Dokumente in dieser Reihenfolge zu lesen:

1. **[Authentifizierung und Sicherheit (authentication.md)](./authentication.md)**: Erfahren Sie, wie Sie RSA-Schlüsselpaare generieren und den Signatur-Verifizierungsmechanismus zwischen SDK und Plattform verstehen.
2. **[API-Referenz (api-reference.md)](./api-reference.md)**: Enthält detaillierte Anweisungen für alle unterstützten API-Endpunkte (z. B. Wallet-Erstellung, Auszahlung) und Webhook-Formate.
3. **[Beispiele und Tools (examples.md)](./examples.md)**: Zeigt komplexere szenariobasierte Codebeispiele und Anweisungen zur Verwendung der integrierten CLI-Tools.
4. **[Anhang (appendix.md)](./appendix.md)**: Statische Wörterbuchinformationen wie unterstützte ChainIDs, Token-Typen und Vertragsadressen.

## Kontakt

Wenn Sie Fragen haben, kontaktieren Sie bitte den Dienstanbieter:  
Telegram: [@ZeroSerivce](https://t.me/ZeroSerivce)