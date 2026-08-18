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

    const outOrderNo = "TEST_ORDER_123456";
    const tokenId = 6;
    const quantity = "0.01";
    const notifyUrl = "https://your-domain.com/callback";

    const { data } = await sdk.newOrder(outOrderNo, tokenId, quantity, notifyUrl);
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
