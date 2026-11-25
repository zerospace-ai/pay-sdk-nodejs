# Örnekler ve Araçlar

Bu belge iki bölüme ayrılmıştır:
1. **Senaryo Tabanlı Kod Örnekleri:** Pratik kodda API çağrılarının ve doğrulamalarının nasıl işleneceğini gösterir.
2. **CLI Araçları Kılavuzu:** Hızlı test için SDK'da bulunan derlenmiş yürütülebilir dosyaların nasıl kullanılacağını açıklar.

---

## 1. Senaryo Tabanlı Kod Örnekleri

### 1.1 Tam API Çağrısı ve Yanıt Doğrulaması

Aşağıdaki kod, bir "Kullanıcı Oluştur" isteği oluşturmak, HTTP isteğini göndermek ve platform tarafından döndürülen verilerin imzasının güvenliğini doğrulamak için SDK'nın nasıl kullanılacağını gösterir.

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

## 2. Komut Satırı ve Örnek Çalıştırma Kılavuzu

SDK, her API uç noktasını hızlı bir şekilde test etmek için örnek komut dosyaları sağlar.

### 2.1 Örnek Komut Dosyalarını Çalıştırma

Node.js kullanarak `example/` dizinindeki komut dosyalarını doğrudan çalıştırın:
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 Yapılandırma Dosyasını Hazırlama

Komut dosyalarını çalıştırmadan önce, yapılandırılmış `config.yaml` dosyasının projenin kök dizinine yerleştirildiğinden emin olun.

### 2.3 Uç Nokta Komutlarını Test Etme

#### Yeni Kullanıcı Kaydet
1. `config.yaml` içindeki `UserOpenId` alanını değiştirin.
2. `node example/create_user.js` komutunu çalıştırın.
3. OpenId zaten kayıtlıysa, araç bir hata döndürür.

#### Cüzdan Kaydı
1. `config.yaml` içinde `UserOpenId` ve `ChainID` değerlerini belirtin.
2. `node example/create_wallet.js` komutunu çalıştırın.

#### Para Yatırma Adreslerini Al
1. `config.yaml` içinde `UserOpenId` ve sorgulanan `ChainIDs` değerlerini (örneğin, "1,56") belirtin.
2. `node example/get_wallet_addresses.js` komutunu çalıştırın.

#### Para Çekme Başvurusu
1. `config.yaml` içinde aşağıdakileri belirtin:
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (Benzersiz sipariş kopyalamayı önleme kodu)
   * `CallbackUrl`
2. `node example/user_withdraw_by_open_id.js` komutunu çalıştırın.

#### Kasa Siparişi Oluştur
1. `config.yaml` dosyasında `OutOrderNo`, `OutUserId` (sabit adres modunda zorunlu), `TokenId`, `Quantity`, `NotifyUrl` ve `OrderDetail` bilgilerini belirtin.
2. `node example/new_order.js` komutunu çalıştırın.

#### Cüzdan Bakiyesini Sorgula
1. `config.yaml` içinde `WalletAddress`, `ContractAddress` ve `WalletBalanceChainId` değerlerini belirtin.
2. `node example/wallet_balance.js` komutunu çalıştırın.