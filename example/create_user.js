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
    const { data, headers } = await sdk.createUser(openId);

    console.log('Response:', JSON.stringify(data, null, 2));

    // Only verify signature on SUCCESS code (1), same as Go example
    if (data && data.code === 1) {
      const rsa = new (require('../api/api_rsa').RSAApi)(sdk.sdk);
      const mapObj = require('../rsa_utils/rsa_utils').toStringMap(JSON.stringify(data));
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
