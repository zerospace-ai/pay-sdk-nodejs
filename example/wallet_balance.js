const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { CryptoPaySDK } = require('..');
const { RSAApi } = require('../api/api_rsa');
const { toStringMap } = require('../rsa_utils/rsa_utils');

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
    });

    const address = conf.WalletAddress || 'rXXXXXXXXXXXXXXXXXXXXXXXXXXXX';
    const contractAddress = conf.ContractAddress || 'XRP';
    const chainId = conf.WalletBalanceChainId !== undefined ? Number(conf.WalletBalanceChainId) : 5;

    const { data, headers } = await sdk.getWalletBalance(address, contractAddress, chainId);

    console.log('Response:', JSON.stringify(data, null, 2));

    // Verify signature on SUCCESS code (1) if sign is present
    if (data && data.code === 1) {
      if (data.sign) {
        const rsa = new RSAApi(sdk.sdk);
        const mapObj = toStringMap(JSON.stringify(data));
        await rsa.verifyRSAsignature(mapObj, data.sign);
        console.log('VerifyRSAsignature success');
      }
      console.log('Wallet Address:', address);
      console.log('Contract / Token:', contractAddress);
      console.log('Chain ID:', chainId);
      console.log('Balance:', data.data);
    } else {
      console.log('Request failed or code != 1:', data ? data.msg : 'unknown');
    }
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
})();
