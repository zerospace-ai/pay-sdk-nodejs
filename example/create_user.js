const fs = require('fs');
const yaml = require('js-yaml');
const { CryptoPaySDK } = require('..');

(async () => {
  try {
    const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));
    const sdk = new CryptoPaySDK({
      apiKey: conf.ApiKey,
      apiSecret: conf.ApiSecret,
      platformPubKey: conf.PlatformPubKey,
      platformRiskPubKey: conf.PlatformRiskPubKey,
      rsaPrivateKey: conf.RsaPrivateKey,
      endpoint: conf.Endpoint,
      signVersion: conf.SignVersion, // 'v2' (default) or 'v1'
    });

    const openId = conf.UserOpenId;
    const { data, rawBody } = await sdk.createUser(openId);

    console.log('Response:', JSON.stringify(data, null, 2));

    // Only verify signature on SUCCESS code (1), same as Go example
    if (data && data.code === 1) {
      sdk.verifyResponseSignature(rawBody);
      console.log('VerifyRSAsignature success');
    } else {
      console.log('Skip RSA verify since code != 1');
    }
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
})();
