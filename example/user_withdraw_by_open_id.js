const fs = require('fs');
const yaml = require('js-yaml');
const { CryptoPaySDK } = require('..');
const { RSAApi } = require('../api/api_rsa');
const { toStringMap } = require('../rsa_utils/rsa_utils');

(async () => {
  try {
    const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));
    const sdk = new CryptoPaySDK({
      apiKey: conf.ApiKey,
      apiSecret: conf.ApiSecret,
      platformPubKey: conf.PlatformPubKey,
      platformRiskPubKey: conf.PlatformRiskPubKey,
      rsaPrivateKey: conf.RsaPrivateKey,
    });

    const openId = conf.UserOpenId;
    const tokenId = conf.TokenId;
    const amount = conf.Amount;
    const addressTo = conf.AddressTo;
    const callbackUrl = conf.CallbackUrl; // YAML uses CallbackUrl, request JSON is CallBackUrl
    const safeCheckCode = conf.SafeCheckCode;

    const { data } = await sdk.userWithdrawByOpenID(openId, tokenId, amount, addressTo, callbackUrl, safeCheckCode);
    console.log('Response:', JSON.stringify(data, null, 2));

    if (data && data.code === 1) {
      const rsa = new RSAApi(sdk.sdk);
      const mapObj = toStringMap(JSON.stringify(data));
      await rsa.verifyRSAsignature(mapObj, data.sign);
      console.log('VerifyRSAsignature success');
    } else {
      console.log('Skip RSA verify since code != 1');
    }
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
})();
