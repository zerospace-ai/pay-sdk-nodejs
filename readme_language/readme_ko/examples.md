# 예제 및 도구

이 문서는 두 부분으로 나뉩니다.
1. **시나리오 기반 코드 예제:** 실제 코드에서 API 호출 및 검증을 처리하는 방법을 보여줍니다.
2. **CLI 도구 가이드:** 빠른 테스트를 위해 SDK에 포함된 컴파일된 실행 파일을 사용하는 방법을 설명합니다.

---

## 1. 시나리오 기반 코드 예제

### 1.1 완전한 API 호출 및 응답 검증

다음 코드는 SDK를 사용하여 "사용자 생성" 요청을 빌드하고 HTTP 요청을 보내고 플랫폼에서 반환된 데이터의 서명 보안을 검증하는 방법을 보여줍니다.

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

## 2. 명령줄 및 예제 실행 가이드

SDK는 각 API 엔드포인트를 빠르게 테스트하기 위한 예제 스크립트를 제공합니다.

### 2.1 예제 스크립트 실행

Node.js를 사용하여 `example/` 디렉터리 내의 스크립트를 직접 실행합니다.
* **Windows / Mac / Linux:** `node example/create_user.js`

### 2.2 구성 파일 준비

스크립트를 실행하기 전에 구성된 `config.yaml` 파일이 프로젝트 루트 디렉터리에 있는지 확인하십시오.

### 2.3 엔드포인트 명령 테스트

#### 새 사용자 등록
1. `config.yaml`의 `UserOpenId` 필드를 수정합니다.
2. `node example/create_user.js`를 실행합니다.
3. OpenId가 이미 등록된 경우 도구에서 오류를 반환합니다.

#### 지갑 등록
1. `config.yaml`에 `UserOpenId` 및 `ChainID`를 지정합니다.
2. `node example/create_wallet.js`를 실행합니다.

#### 입금 주소 얻기
1. `config.yaml`에 `UserOpenId`와 조회할 `ChainIDs`(예: "1,56")를 지정합니다.
2. `node example/get_wallet_addresses.js`를 실행합니다.

#### 출금 신청
1. `config.yaml`에 다음을 지정합니다.
   * `UserOpenId`
   * `TokenId`
   * `Amount`
   * `AddressTo`
   * `SafeCheckCode` (고유한 주문 중복 방지 코드)
   * `CallbackUrl`
2. `node example/user_withdraw_by_open_id.js`를 실행합니다.

#### 카셔 주문 생성
1. `config.yaml`에서 `OutOrderNo`, `OutUserId`(고정 주소 모드 필수), `TokenId`, `Quantity`, `NotifyUrl`, `OrderDetail`을 지정합니다.
2. `node example/new_order.js`를 실행합니다.

#### 지갑 잔액 조회
1. `config.yaml`에서 `WalletAddress`, `ContractAddress`, `WalletBalanceChainId`를 지정합니다.
2. `node example/wallet_balance.js`를 실행합니다.