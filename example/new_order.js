const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { CryptoPaySDK } = require('..');

(async () => {
  try {
    const configPath = fs.existsSync('config.yaml') ? 'config.yaml' : path.join(__dirname, '../config.yaml.example');
    const conf = yaml.load(fs.readFileSync(configPath, 'utf8'));
    const sdk = new CryptoPaySDK({
      apiKey: conf.ApiKey,
      apiSecret: conf.ApiSecret,
      platformPubKey: conf.PlatformPubKey,
      platformRiskPubKey: conf.PlatformRiskPubKey,
      rsaPrivateKey: conf.RsaPrivateKey,
      endpoint: conf.Endpoint,
      signVersion: conf.SignVersion, // 'v2' (default) or 'v1'
    });

    const outOrderNo = conf.OutOrderNo || 'TEST_ORDER_123456';
    // Required in fixed-address mode; leave empty/null only if address-pool mode is enabled
    const outUserId = conf.OutUserId || '';
    const tokenId = conf.TokenId !== undefined ? Number(conf.TokenId) : 6;
    const quantity = conf.Quantity !== undefined ? conf.Quantity : '0.01';
    const notifyUrl = conf.NotifyUrl !== undefined ? conf.NotifyUrl : 'https://your-domain.com/callback';
    const orderDetail = conf.OrderDetail || '';

    const { data, rawBody } = await sdk.newOrder({
      outOrderNo,
      outUserId,
      tokenId,
      quantity,
      notifyUrl,
      orderDetail,
    });
    console.log('Response:', JSON.stringify(data, null, 2));

    if (data && data.code === 1) {
      if (data.sign) {
        sdk.verifyResponseSignature(rawBody);
        console.log('VerifyRSAsignature success');
      }
      if (data.data) {
        console.log('Deposit Address:', data.data.addresses);
        console.log('Cashier URL:', data.data.cashierUrl);
      }
    } else {
      console.log('Skip RSA verify since code != 1');
    }
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
})();
