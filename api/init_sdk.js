class SDKConfig {
    constructor({
        apiKey,
        apiSecret,
        platformPubKey,
        platformRiskPubKey,
        rsaPrivateKey,
        timeout = 15000
    }) {
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
        this.platformPubKey = platformPubKey;
        this.platformRiskPubKey = platformRiskPubKey;
        this.rsaPrivateKey = rsaPrivateKey;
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
}

function newSDK(conf) {
    return new Sdk(conf);
}

module.exports = {
    SDKConfig, 
    Sdk,
    newSDK
};
