# Ejemplos 📝

Este documento proporciona ejemplos de uso para el CryptoPay nodejs SDK, incluyendo la ejecución de Demo, generación de claves y manejo de callbacks.

## 1 Objeto de Instancia SDK 🛠️

### 1.1 Configuración Requerida ⚙️

1. Registre su nombre de negocio y obtenga el `ApiKey` y `ApiSecret`;

2. Genere su propio par de claves `RSA`;

3. Prepare la clave pública `RSA` de la plataforma;

### 1.2 Creando un Objeto de Firma 🔏

1. Agregue un archivo de configuración `config.yaml`.

```yaml
# Configurar información de negocio
ApiKey: ""
ApiSecret: ""
# Clave pública de la plataforma
PlatformPubKey: ""
# Clave pública para bloquear la plataforma
PlatformRiskPubKey: ""
# Su propia clave privada
RsaPrivateKey: ""
```

2. Cargue el archivo de configuración y cree el objeto API.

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

### 1.3 Crear y firmar los datos de solicitud. ✍️

Usemos la creación de usuario como ejemplo.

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

### 1.4 Rellenar e Iniciar la Solicitud 🚀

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

### 1.5 Verificar el análisis de los datos de retorno ✅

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

## 2. Ejecutar comandos 📞

### 2.1. Registrar un nuevo usuario 🆕

Ve al directorio **pay\_sdk\_nodejs/** del SDK y modifica el campo **UserOpenId** en el archivo **config.yaml**.

Luego ejecuta `node example/create_user.js` para registrar un nuevo usuario en la plataforma.

Si intentas registrar un **UserOpenId** que ya existe, se devolverá un error.

### 2.2. Registro de wallet 💼

Ve al directorio **pay\_sdk\_nodejs/** y completa los campos **UserOpenId** y **ChainID** en el archivo **config.yaml**.

Luego ejecuta `node example/create_wallet.js` para completar el registro de la wallet del usuario en la plataforma.

### 2.3. Obtener dirección de depósito 📍

Ve al directorio **pay\_sdk\_nodejs/** y completa los campos **UserOpenId** y **ChainIDs** en el archivo **config.yaml**.

Luego ejecuta `node example/get_wallet_addresses.js`.

### 2.4. Retiro 💸

Ve al directorio **pay\_sdk\_nodejs/** y completa los campos **UserOpenId**, **TokenId**, **Amount**, **AddressTo**, **SafeCheckCode** y **CallbackUrl** en el archivo **config.yaml**.

Luego ejecuta `node example/user_withdraw_by_open_id.js`.
