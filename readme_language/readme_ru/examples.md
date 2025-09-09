# Примеры 📝

Этот документ предоставляет примеры использования CryptoPay nodejs SDK, включая запуск Demo, генерацию ключей и обработку обратных вызовов.

## 1 Объект экземпляра SDK 🛠️

### 1.1 Необходимая конфигурация ⚙️

1. Зарегистрируйте название вашего бизнеса и получите `ApiKey` и `ApiSecret`;

2. Сгенерируйте свою собственную пару ключей `RSA`;

3. Подготовьте публичный ключ `RSA` платформы;

### 1.2 Создание объекта подписи 🔏

1. Добавьте файл конфигурации `config.yaml`.

```yaml
# Настройка информации о бизнесе
ApiKey: ""
ApiSecret: ""
# Публичный ключ платформы
PlatformPubKey: ""
# Публичный ключ для блокировки платформы
PlatformRiskPubKey: ""
# Ваш собственный приватный ключ
RsaPrivateKey: ""
```

2. Загрузите файл конфигурации и создайте объект API.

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

### 1.3 Создание и подпись данных запроса. ✍️

Возьмем создание пользователя в качестве примера.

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

### 1.4 Заполнение и инициирование запроса 🚀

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

### 1.5 Проверка и разбор возвращаемых данных ✅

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

## 2. Выполнение команд 📞

### 2.1. Регистрация нового пользователя 🆕

Перейдите в каталог **pay\_sdk\_nodejs/** SDK и измените поле **UserOpenId** в файле **config.yaml**.

Затем выполните `node example/create_user.js`, чтобы зарегистрировать нового пользователя на платформе.

Если вы попытаетесь зарегистрировать уже существующий **UserOpenId**, будет возвращена ошибка.

### 2.2. Регистрация кошелька 💼

Перейдите в каталог **pay\_sdk\_nodejs/** и укажите поля **UserOpenId** и **ChainID** в файле **config.yaml**.

Затем выполните `node example/create_wallet.js`, чтобы завершить регистрацию кошелька пользователя на платформе.

### 2.3. Получение адреса для пополнения 📍

Перейдите в каталог **pay\_sdk\_nodejs/** и укажите поля **UserOpenId** и **ChainIDs** в файле **config.yaml**.

Затем выполните `node example/get_wallet_addresses.js`.

### 2.4. Вывод средств 💸

Перейдите в каталог **pay\_sdk\_nodejs/** и укажите поля **UserOpenId**, **TokenId**, **Amount**, **AddressTo**, **SafeCheckCode**, **CallbackUrl** в файле **config.yaml**.

Затем выполните `node example/user_withdraw_by_open_id.js`.
