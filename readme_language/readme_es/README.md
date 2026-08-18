# CryptoPay nodejs SDK

![nodejs Version](https://img.shields.io/badge/nodejs-24+-blue.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Telegram](https://img.shields.io/badge/chat-Telegram-blue?logo=telegram)](https://t.me/ZeroSerivce)

## Bienvenido a CryptoPay nodejs SDK

CryptoPay nodejs SDK es un SDK de servicio de criptomonedas profesional implementado en Node.js, que proporciona funciones como registro de usuarios, generación de billeteras, notificaciones de devolución de llamadas de depósitos y retiros.
Ha sido ampliamente utilizado y ha demostrado ser seguro, estable y fácilmente ampliable.

## Instalación

```bash
git clone https://github.com/zerospace-ai/pay-sdk-nodejs.git
```

> **Nota:** La compilación requiere nodejs 24+.

## Inicio Rápido

### 1. Preparar la Configuración

Antes de utilizar el SDK, debe preparar el archivo de configuración `config.yaml`, que contiene la información de autenticación del comerciante y las claves públicas/privadas:

```yaml
ApiKey: "your_api_key"
ApiSecret: "your_api_secret"
PlatformPubKey: "platform_public_key"
PlatformRiskPubKey: "platform_risk_public_key"
RsaPrivateKey: "your_rsa_private_key"
```

> **💡 Consejo:** Para obtener detalles sobre cómo generar el propio par de claves RSA del comerciante (`RsaPrivateKey`) y los mecanismos detallados de autenticación y seguridad, lea [Autenticación y Seguridad (authentication.md)](./authentication.md).

### 2. Inicializar el SDK y Enviar Solicitud

Aquí hay un ejemplo completo que demuestra cómo inicializar la instancia del SDK y llamar a la API "Crear Nuevo Usuario":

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

## Conceptos Clave y Navegación

Para utilizar mejor este SDK, le recomendamos que lea los documentos restantes en el siguiente orden:

1. **[Autenticación y Seguridad (authentication.md)](./authentication.md)**: Aprenda cómo generar pares de claves RSA y el mecanismo de verificación de firmas entre el SDK y la plataforma.
2. **[Referencia de API (api-reference.md)](./api-reference.md)**: Contiene instrucciones detalladas para todos los puntos finales de API compatibles (por ejemplo, creación de billetera, retiro) y formatos de webhook.
3. **[Ejemplos y Herramientas (examples.md)](./examples.md)**: Vea ejemplos de código basados en escenarios más complejos e instrucciones sobre el uso de las herramientas CLI integradas del SDK.
4. **[Apéndice (appendix.md)](./appendix.md)**: Información de diccionario estático, como ChainIDs admitidos, tipos de tokens y direcciones de contratos.

## Contacto

Si tiene alguna pregunta, comuníquese con el proveedor de servicios:  
Telegram: [@ZeroSerivce](https://t.me/ZeroSerivce)