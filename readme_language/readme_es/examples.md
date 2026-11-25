# Ejemplos y Herramientas

Este documento se divide en dos partes:
1. **Ejemplos de Código Basados en Escenarios:** Demuestra cómo manejar llamadas API y verificaciones en código práctico.
2. **Guía de Herramientas CLI:** Explica cómo utilizar los archivos ejecutables compilados incluidos con el SDK para pruebas rápidas.

---

## 1. Ejemplos de Código Basados en Escenarios

### 1.1 Llamada Completa a la API y Verificación de Respuesta

El siguiente código demuestra cómo utilizar el SDK para construir una solicitud "Crear Usuario", enviar la solicitud HTTP y verificar la seguridad de la firma de los datos devueltos por la plataforma.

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

## 2. Guía de Línea de Comandos y Ejecución de Ejemplos

El SDK proporciona scripts de ejemplo para probar rápidamente cada punto final de la API.

### 2.1 Ejecutar Scripts de Ejemplo

Ejecute directamente los scripts en el directorio `example/` usando Node.js:
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 Preparar Archivo de Configuración

Antes de ejecutar los scripts, asegúrese de que el archivo configurado `config.yaml` se encuentre en el directorio raíz del proyecto.

### 2.3 Prueba de Comandos de Puntos Finales

#### Registrar Nuevo Usuario
1. Modifique el campo `UserOpenId` en `config.yaml`.
2. Ejecute `node example/create_user.js`.
3. Si el OpenId ya está registrado, la herramienta devolverá un error.

#### Registro de Billetera
1. Especifique `UserOpenId` y `ChainID` en `config.yaml`.
2. Ejecute `node example/create_wallet.js`.

#### Obtener Direcciones de Depósito
1. Especifique `UserOpenId` y los `ChainIDs` a consultar (por ejemplo, "1,56") en `config.yaml`.
2. Ejecute `node example/get_wallet_addresses.js`.

#### Solicitar Retiro
1. Especifique lo siguiente en `config.yaml`:
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (Código anti-duplicación de pedido único)
   * `CallbackUrl`
2. Ejecute `node example/user_withdraw_by_open_id.js`.

#### Crear orden de caja
1. Especifique `OutOrderNo`, `OutUserId` (obligatorio en modo de dirección fija), `TokenId`, `Quantity`, `NotifyUrl` y `OrderDetail` en `config.yaml`.
2. Ejecute `node example/new_order.js`.

#### Consultar Saldo de Billetera
1. Especifique `WalletAddress`, `ContractAddress` y `WalletBalanceChainId` en `config.yaml`.
2. Ejecute `node example/wallet_balance.js`.