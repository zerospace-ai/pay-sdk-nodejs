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

    const address = conf.WalletAddress || 'rXXXXXXXXXXXXXXXXXXXXXXXXXXXX';
    const contractAddress = conf.ContractAddress || 'XRP';
    const chainId = conf.WalletBalanceChainId !== undefined ? Number(conf.WalletBalanceChainId) : 5;

    const { data, rawBody } = await sdk.getWalletBalance(address, contractAddress, chainId);

    console.log('Response:', JSON.stringify(data, null, 2));

    // Verify signature on SUCCESS code (1) if sign is present
    if (data && data.code === 1) {
      if (data.sign) {
        sdk.verifyResponseSignature(rawBody);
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
