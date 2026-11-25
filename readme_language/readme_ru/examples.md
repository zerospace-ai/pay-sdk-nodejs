# Примеры и инструменты

Этот документ разделен на две части:
1. **Примеры кода на основе сценариев:** Демонстрирует, как обрабатывать вызовы API и проверки в практическом коде.
2. **Руководство по инструментам CLI:** Объясняет, как использовать скомпилированные исполняемые файлы, поставляемые с SDK, для быстрого тестирования.

---

## 1. Примеры кода на основе сценариев

### 1.1 Полный вызов API и проверка ответа

В следующем коде показано, как использовать SDK для создания запроса "Создать пользователя", отправки HTTP-запроса и проверки безопасности подписи данных, возвращаемых платформой.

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

## 2. Руководство по командной строке и запуску примеров

SDK предоставляет примеры скриптов для быстрого тестирования каждой конечной точки API.

### 2.1 Запуск примеров скриптов

Запускайте скрипты в каталоге `example/` напрямую с помощью Node.js:
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 Подготовка файла конфигурации

Перед запуском скриптов убедитесь, что настроенный файл `config.yaml` помещен в корневой каталог проекта.

### 2.3 Тестирование команд конечной точки

#### Регистрация нового пользователя
1. Измените поле `UserOpenId` в `config.yaml`.
2. Запустите `node example/create_user.js`.
3. Если OpenId уже зарегистрирован, инструмент вернет ошибку.

#### Регистрация кошелька
1. Укажите `UserOpenId` и `ChainID` в `config.yaml`.
2. Запустите `node example/create_wallet.js`.

#### Получить адреса пополнения
1. Укажите `UserOpenId` и запрашиваемые `ChainIDs` (например, "1,56") в `config.yaml`.
2. Запустите `node example/get_wallet_addresses.js`.

#### Заявка на вывод средств
1. Укажите следующее в `config.yaml`:
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (Уникальный код для предотвращения дублирования заказа)
   * `CallbackUrl`
2. Запустите `node example/user_withdraw_by_open_id.js`.

#### Создание кассового ордера
1. Укажите `OutOrderNo`, `OutUserId` (обязательно в режиме фиксированного адреса), `TokenId`, `Quantity`, `NotifyUrl` и `OrderDetail` в `config.yaml`.
2. Запустите `node example/new_order.js`.

#### Запрос баланса кошелька
1. Укажите `WalletAddress`, `ContractAddress` и `WalletBalanceChainId` в `config.yaml`.
2. Запустите `node example/wallet_balance.js`.