class SDKConfig {
    constructor({
        apiKey,
        apiSecret,
        platformPubKey,
        platformRiskPubKey,
        rsaPrivateKey,
        endpoint = '',
        signVersion = 'v2',
        timeout = 15000
    }) {
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
        this.platformPubKey = platformPubKey;
        this.platformRiskPubKey = platformRiskPubKey;
        this.rsaPrivateKey = rsaPrivateKey;
        this.endpoint = endpoint;
        // "v2" (default) or "v1" (deprecated); v1 is rejected once the platform has switched the merchant to v2 only
        const version = String(signVersion || 'v2').trim().toLowerCase();
        if (version !== 'v1' && version !== 'v2') {
            throw new Error(`unsupported signVersion "${signVersion}", expected v1 or v2`);
        }
        if (version === 'v1') {
            process.emitWarning(
                'Signature v1 (MD5 / MD5withRSA) is deprecated; please migrate to signature v2.',
                { type: 'DeprecationWarning', code: 'DEP_CRYPTOPAY_V1' }
            );
        }
        this.signVersion = version;
        this.timeout = timeout;
    }
}

class Sdk {
    constructor(config) {
        this.config = config;
    }

    initSDK() {
        return Promise.resolve();
    }

    getApiKey() {
        return this.config.apiKey;
    }

    isV2() {
        return this.config.signVersion === 'v2';
    }
}

function newSDK(conf) {
    return new Sdk(conf);
}

module.exports = {
    SDKConfig, 
    Sdk,
    newSDK
};
