const assert = require('assert');
const crypto = require('crypto');
const { CryptoPaySDK } = require('..');
const { Signer } = require('../api/sign_pack');
const { RSAApi } = require('../api/api_rsa');
const {
  composeParams,
  composeCallbackParams,
  toStringMap,
  parsePublicKey,
  verifySignature,
  verifySignatureSHA256,
  loadPrivateKeyFromBase64,
  signDataSHA256,
} = require('../rsa_utils/rsa_utils');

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

  // 4. V2 official doc vector
  const v2Secret = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  const v2Sdk = new CryptoPaySDK({
    apiKey: 'test_key',
    apiSecret: v2Secret,
    platformPubKey: pubB64,
    platformRiskPubKey: pubB64,
    rsaPrivateKey: privB64,
  });
  assert.strictEqual(v2Sdk.sdk.isV2(), true);
  const v2Signer = new Signer(v2Sdk.sdk);
  const v2Packed = await v2Signer.signPackV2(
    'POST',
    '/sdk/api/v2/exchange/deposit',
    { outOrderNo: 'T1', quantity: '10', tokenId: '4', ignored: null },
    '1797300000000',
    'a1b2c3d4e5f60718'
  );
  const expectedSTS = 'POST\n/sdk/api/v2/exchange/deposit\n1797300000000\na1b2c3d4e5f60718\noutOrderNo=T1&quantity=10&tokenId=4';
  const expectedHmac = crypto.createHmac('sha256', v2Secret).update(expectedSTS, 'utf8').digest('hex');
  assert.strictEqual(v2Packed.sign, expectedHmac);
  assert.strictEqual(v2Packed.sign.length, 64);
  verifySignatureSHA256(parsePublicKey(pubB64), expectedSTS, v2Packed.clientSign);

  // 5. v2 (with nonce) is the default; v1 is opt-in; anything else is rejected
  let capturedHeaders = null;
  let capturedUrl = null;
  const mockHttp = {
    post: async (urlPath, body, opts) => {
      capturedUrl = urlPath;
      capturedHeaders = opts.headers;
      return { data: { code: 1, msg: 'ok' }, headers: {} };
    },
  };
  const v2ClientSdk = new CryptoPaySDK({
    apiKey: 'test_key',
    apiSecret: v2Secret,
    platformPubKey: pubB64,
    rsaPrivateKey: privB64,
    httpClient: mockHttp,
  });
  await v2ClientSdk.newOrder('T1', 4, '10');
  assert.strictEqual(capturedUrl, '/api/v2/exchange/cashier/newOrder');
  assert.strictEqual(capturedHeaders.key, 'test_key');
  assert.match(capturedHeaders.nonce, /^[A-Za-z0-9_-]{8,64}$/);
  assert.strictEqual(capturedHeaders.signVersion, '2');
  assert.strictEqual(capturedHeaders.sign.length, 64);
  const orderSTS = `POST\n/sdk/api/v2/exchange/cashier/newOrder\n${capturedHeaders.timestamp}\n${capturedHeaders.nonce}\noutOrderNo=T1&quantity=10&tokenId=4`;
  assert.strictEqual(capturedHeaders.sign, crypto.createHmac('sha256', v2Secret).update(orderSTS, 'utf8').digest('hex'));
  verifySignatureSHA256(parsePublicKey(pubB64), orderSTS, capturedHeaders.clientSign);

  // v1 switch
  const v1ClientSdk = new CryptoPaySDK({
    apiKey: 'your_api_key',
    apiSecret: 'your_api_secret',
    platformPubKey: pubB64,
    rsaPrivateKey: privB64,
    signVersion: 'v1',
    httpClient: mockHttp,
  });
  assert.strictEqual(v1ClientSdk.sdk.isV2(), false);
  await v1ClientSdk.newOrder('T1', 4, '10');
  assert.strictEqual(capturedHeaders.nonce, undefined);
  assert.strictEqual(capturedHeaders.signVersion, undefined);
  assert.strictEqual(capturedHeaders.sign.length, 32);

  // 6. Response & callback verification (v2 SHA256withRSA + null data + v1 legacy fallback)
  const rsaApi = new RSAApi(v2Sdk.sdk);
  const privObj = loadPrivateKeyFromBase64(privB64);
  const rspSignStr = 'code=1&data=12&msg=ok&signType=SHA256withRSA&timestamp=1797300000123';
  const rspSig = signDataSHA256(privObj, rspSignStr);
  rsaApi.verifyResponseSignature({
    code: 1,
    msg: 'ok',
    data: { b: '2', a: 1 },
    timestamp: '1797300000123',
    signType: 'SHA256withRSA',
    sign: rspSig,
  });

  const nullRspStr = 'code=1&msg=ok&signType=SHA256withRSA&timestamp=1797300000124';
  v2Sdk.verifyResponseSignature({
    code: 1,
    msg: 'ok',
    data: null,
    timestamp: '1797300000124',
    signType: 'SHA256withRSA',
    sign: signDataSHA256(privObj, nullRspStr),
  });

  const cbParams = { amount: '5.0', flag: '', signType: 'SHA256withRSA', status: '1' };
  cbParams.sign = signDataSHA256(privObj, composeCallbackParams(cbParams));
  v2Sdk.verifyCallbackSignature(cbParams);
  v2Sdk.verifyRiskCallbackSignature(cbParams);

  const legacySdk = new CryptoPaySDK({
    apiKey: 'k',
    apiSecret: 's',
    platformPubKey: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAohTzJmjBrMkS/2gdhvs9IkO68z/+vpVLNguGObkS7sGvTwm3GidqHjqgJ++pKy+VChuk/MuBOGuCuoGJbOuJeYqPKxwK8V0g+YjUAkHx6RIdvrEjqUdDyjx/KFYMS095VjftFgJ/NWLjNPyRmtjgQSjYisle70ylR5ZWxv7GNQDwYQ4WBB0fcpjSiPy0YWiFxc78ZG46kvR7AAbyqKcOVexkh03hi6wh6qxIGueBNFGjeNuFS1zovYJiAl8MgjBLeofss1AKvCe4wUp07IYB7m43f4a1mSiHi592Cmy2QOJwlefPD6T844MZxnoSD3IYHo4t9GbJxrciAbuyvCzeAQIDAQAB',
  });
  const legacyCb = JSON.parse('{"amount":"5.0000000000","chainid":"61900","confirm":"2","createdtime":"1780996044000","fee":"0.000000000000000000","flag":"","from":"0xAcd7B41719451699fE5171cEB42b78AB22C6F65B","hash":"0x8eed4f0e50a5bd19af6600a2315eec6927520d9c277e7a557b0edbeeebaf8b68","openid":"TCL_0xacd7b41719451699fe5171ceb42b78ab22c6f65b","safecode":"","sign":"Ifz+RfrfjxedvibLjhTqQo2bWCL0I1FuFetx21GOAJM9pfCu90H1ZmGS3RrW9GUA7g8ZZxYHLF79R4oXJg3h40KhPienOEbePu2VBacYeg2vg5P8yITXMBUx6fzYgV+Dxe5NO/7BQJcSSf5iFvgar26ZK6fPPd040ja3uJahER2Hg8/jw2gH3XhUSeLGpLX+fFPlFOqjMELP2AKh5EU5s+He+V73QIfSxfjU8aeWDL2DsXadgAeDxlSdYbh/OhPvqqlHoyBMK2uUrwC7L1UU1cYf8aBXepMIXvsH7V0lZTQuxKYTbxEJG6glblkFf6VRnY+JvbE10rUZq8EuUd1e2g\\u003d\\u003d","status":"1","timestamp":"1780998888243","to":"0xA6927B87e9bE422231a3FBdaA6a36217E87f6282","tokenaddress":"0xBc7228CD5b43fd0d0D63C84dCbB010207c74c565","tokenid":"6190003","totalvalue":"0E-8","type":"1"}');
  legacySdk.verifyCallbackSignature(legacyCb);

  for (const signVersion of [undefined, null, '', 'v2']) {
    assert.strictEqual(new CryptoPaySDK({ signVersion }).sdk.isV2(), true);
  }
  assert.throws(() => new CryptoPaySDK({ signVersion: 'v3' }), /unsupported signVersion/);

  // 7. Callbacks may be form-urlencoded or JSON, v1 or v2
  for (const signType of [undefined, 'SHA256withRSA']) {
    const params = { amount: '5.0', flag: '', createdAt: 'Mon Nov 16 12:13:29 CST 2026' };
    if (signType) params.signType = signType;
    params.sign = await v2Sdk.signClient(params);
    for (const raw of [new URLSearchParams(params).toString(), JSON.stringify(params)]) {
      const got = v2Sdk.parseCallbackParams(Buffer.from(raw));
      assert.deepStrictEqual(got, params);
      v2Sdk.verifyCallbackSignature(got);
      v2Sdk.verifyRiskCallbackSignature(got);
    }
  }
  assert.throws(() => v2Sdk.parseCallbackParams(''));
  assert.throws(() => v2Sdk.parseCallbackParams('{bad'));

  // 8. End to end over HTTP: rawBody keeps the number text the platform signed
  const http = require('http');
  const numData = '{"a":1.0,"b":0.10,"c":12345678901234567890,"d":1e-7,"e":"x\\"1.0"}';
  const numSign = signDataSHA256(privObj, 'code=1&data=1.00.10123456789012345678901e-7x"1.0&msg=ok&signType=SHA256withRSA&timestamp=1');
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(`{"code":1,"msg":"ok","data":${numData},"timestamp":"1","signType":"SHA256withRSA","sign":"${numSign}"}`);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const httpSdk = new CryptoPaySDK({
      apiKey: 'k', apiSecret: 's', platformPubKey: pubB64, rsaPrivateKey: privB64,
      endpoint: `http://127.0.0.1:${server.address().port}/sdk`,
    });
    const { data, rawBody } = await httpSdk.createUser('u1');
    assert.strictEqual(data.code, 1);
    assert.strictEqual(data.data.b, 0.1);
    httpSdk.verifyResponseSignature(rawBody);
  } finally {
    server.close();
  }

  console.log('Node.js newOrder + v2 tests passed!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
