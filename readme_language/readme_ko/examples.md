# 예시 📝

이 문서는 CryptoPay nodejs SDK의 사용 예시를 제공합니다. 데모 실행, 키 생성 및 콜백 처리 등을 포함합니다.

## 1 SDK 인스턴스 객체 🛠️

### 1.1 필수 구성 ⚙️

1. 비즈니스 이름을 등록하고 `ApiKey`와 `ApiSecret`을 얻습니다;

2. 자신의 `RSA` 키 쌍을 생성합니다;

3. 플랫폼의 `RSA` 공개 키를 준비합니다;

### 1.2 서명 객체 생성 🔏

1. 구성 파일 `config.yaml`을 추가합니다.

```yaml
# 비즈니스 정보 구성
ApiKey: ""
ApiSecret: ""
# 플랫폼 공개 키
PlatformPubKey: ""
# 플랫폼 차단용 공개 키
PlatformRiskPubKey: ""
# 자신의 개인 키
RsaPrivateKey: ""
```

2. 구성 파일을 로드하고 API 객체를 생성합니다.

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

### 1.3 요청 데이터 생성 및 서명 ✍️

사용자 생성을 예로 들어 보겠습니다.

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

### 1.4 요청 채우기 및 시작 🚀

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

### 1.5 반환 데이터 검증 및 파싱 ✅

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

## 2. 명령 실행 📞

### 2.1. 새 사용자 등록 🆕

SDK 의 **pay\_sdk\_nodejs/** 디렉토리로 이동하여 **config.yaml** 파일의 **UserOpenId** 필드를 수정하세요.

그런 다음 `node example/create_user.js` 를 실행하여 플랫폼에 새 사용자를 등록합니다.

이미 등록된 **UserOpenId** 를 다시 등록하려고 하면 오류가 반환됩니다.

### 2.2. 지갑 등록 💼

**pay\_sdk\_nodejs/** 디렉토리로 이동하여 **config.yaml** 파일에 **UserOpenId** 와 **ChainID** 를 입력하세요.

그런 다음 `node example/create_wallet.js` 를 실행하여 사용자의 지갑 등록을 완료합니다.

### 2.3. 입금 주소 가져오기 📍

**pay\_sdk\_nodejs/** 디렉토리로 이동하여 **config.yaml** 파일에 **UserOpenId** 와 **ChainIDs** 를 입력하세요.

그런 다음 `node example/get_wallet_addresses.js` 를 실행합니다.

### 2.4. 출금 💸

**pay\_sdk\_nodejs/** 디렉토리로 이동하여 **config.yaml** 파일에 **UserOpenId**, **TokenId**, **Amount**, **AddressTo**, **SafeCheckCode**, **CallbackUrl** 을 입력하세요.

그런 다음 `node example/user_withdraw_by_open_id.js` 를 실행합니다.
