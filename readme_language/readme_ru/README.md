# CryptoPay nodejs SDK

![nodejs Version](https://img.shields.io/badge/nodejs-24+-blue.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Telegram](https://img.shields.io/badge/chat-Telegram-blue?logo=telegram)](https://t.me/ZeroSerivce)

## Добро пожаловать в CryptoPay nodejs SDK

CryptoPay nodejs SDK — это профессиональный SDK для криптовалютных сервисов, реализованный на Node.js. Он предоставляет такие функции, как регистрация пользователей, создание кошельков, уведомления об обратном вызове (callback) при пополнении и вывод средств.
Он широко используется и доказал свою безопасность, стабильность и простоту расширения.

## Установка

```bash
git clone https://github.com/zerospace-ai/pay-sdk-nodejs.git
```

> **Примечание:** Для компиляции требуется nodejs 24+.

## Быстрый старт

### 1. Подготовка конфигурации

Перед использованием SDK необходимо подготовить файл конфигурации `config.yaml`, который содержит информацию для аутентификации продавца и открытые/закрытые ключи:

```yaml
ApiKey: "your_api_key"
ApiSecret: "your_api_secret"
PlatformPubKey: "platform_public_key"
PlatformRiskPubKey: "platform_risk_public_key"
RsaPrivateKey: "your_rsa_private_key"
```

> **💡 Подсказка:** Подробную информацию о том, как сгенерировать собственную пару ключей RSA продавца (`RsaPrivateKey`), а также о подробных механизмах аутентификации и безопасности, читайте в разделе [Аутентификация и безопасность (authentication.md)](./authentication.md).

### 2. Инициализация SDK и отправка запроса

Ниже приведен полный пример, демонстрирующий инициализацию экземпляра SDK и вызов API "Создать нового пользователя":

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

## Ключевые концепции и навигация

Для более эффективного использования этого SDK мы рекомендуем прочитать остальные документы в следующем порядке:

1. **[Аутентификация и безопасность (authentication.md)](./authentication.md)**: Узнайте, как генерировать пары ключей RSA и как работает механизм проверки подписи между SDK и платформой.
2. **[Справочник по API (api-reference.md)](./api-reference.md)**: Содержит подробные инструкции для всех поддерживаемых конечных точек API (например, создание кошелька, вывод средств) и форматов вебхуков.
3. **[Примеры и инструменты (examples.md)](./examples.md)**: Посмотрите более сложные примеры кода для различных сценариев и инструкции по использовании встроенных инструментов CLI SDK.
4. **[Приложение (appendix.md)](./appendix.md)**: Статическая словарная информация, такая как поддерживаемые ChainID, типы токенов и адреса контрактов.

## Контакты

Если у вас есть какие-либо вопросы, обратитесь к поставщику услуг:  
Telegram: [@ZeroSerivce](https://t.me/ZeroSerivce)