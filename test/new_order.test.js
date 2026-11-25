const assert = require('assert');
const crypto = require('crypto');
const { CryptoPaySDK } = require('..');
const { Signer } = require('../api/sign_pack');
const { composeParams, toStringMap, parsePublicKey, verifySignature } = require('../rsa_utils/rsa_utils');

async function run() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'der' },
    privateKeyEncoding: { type: 'pkcs8', format: 'der' },
  });
  const pubB64 = publicKey.toString('base64');
  const privB64 = privateKey.toString('base64');

  const sdk = new CryptoPaySDK({
    apiKey: 'your_api_key',
    apiSecret: 'your_api_secret',
    platformPubKey: pubB64,
    rsaPrivateKey: privB64,
  });
  const signer = new Signer(sdk.sdk);

  // 1. Official MD5 vector test (object form)
  const fullPayload = sdk.buildNewOrderPayload({
    outOrderNo: '1234623',
    outUserId: 'user_10086',
    tokenId: 6,
    quantity: 0.01,
    notifyUrl: 'https://your-domain.com/callback',
    orderDetail: 'VIP会员充值',
  });
  const fullPacked = await signer.signPack(fullPayload, '1770606706659');
  assert.strictEqual(fullPacked.sign, '1b5b885633560f447f38073f964ad51b');

  // Verify positional form matches object form identically
  const posPayload = sdk.buildNewOrderPayload(
    '1234623',
    6,
    0.01,
    'https://your-domain.com/callback',
    'user_10086',
    'VIP会员充值'
  );
  assert.deepStrictEqual(posPayload, fullPayload);

  // Verify RSA clientSign against serialized JSON body
  const parsedMap = toStringMap(fullPacked.body);
  verifySignature(parsePublicKey(pubB64), composeParams(parsedMap), fullPacked.clientSign);

  // 2. Address-pool mode: omitting outUserId, notifyUrl, orderDetail
  const minimalPayload = sdk.buildNewOrderPayload('1234623', '6', '0.01', '', undefined, null);
  assert.deepStrictEqual(minimalPayload, {
    outOrderNo: '1234623',
    tokenId: 6,
    quantity: '0.01',
  });
  const minPacked = await signer.signPack(minimalPayload, '1770606706659');
  const minJson = JSON.parse(minPacked.body);
  assert.strictEqual('outUserId' in minJson, false);
  assert.strictEqual('notifyUrl' in minJson, false);
  assert.strictEqual('orderDetail' in minJson, false);

  const expectedMinSign = signer.generateMD5Sign('outOrderNo=1234623&quantity=0.01&tokenId=6', '1770606706659');
  assert.strictEqual(minPacked.sign, expectedMinSign);
  verifySignature(parsePublicKey(pubB64), composeParams(toStringMap(minPacked.body)), minPacked.clientSign);

  // 3. signPack directly drops null / undefined values
  const directPacked = await signer.signPack({
    outOrderNo: '1234623',
    outUserId: undefined,
    tokenId: 6,
    quantity: '0.01',
    notifyUrl: null,
  }, '1770606706659');
  assert.strictEqual(directPacked.sign, expectedMinSign);
  assert.deepStrictEqual(JSON.parse(directPacked.body), {
    outOrderNo: '1234623',
    tokenId: 6,
    quantity: '0.01',
  });

  console.log('Node.js newOrder tests passed!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
