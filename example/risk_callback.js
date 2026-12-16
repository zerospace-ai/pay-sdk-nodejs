const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const yaml = require("js-yaml");
const path = require("path");
const log = require("console");

const { CryptoPaySDK } = require('..');


function main() {
  log.log("Starting Risk server...");

  const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));

  const apiObj = new CryptoPaySDK({
      apiKey: conf.ApiKey,
      apiSecret: conf.ApiSecret,
      platformPubKey: conf.PlatformPubKey,
      platformRiskPubKey: conf.PlatformRiskPubKey,
      rsaPrivateKey: conf.RsaPrivateKey,
      endpoint: conf.Endpoint,
      signVersion: conf.SignVersion, // 'v2' (default) or 'v1'
    });

  const app = express();
  // Keep the raw body: callbacks may be form-urlencoded or JSON
  app.use(bodyParser.raw({ type: () => true }));

  app.post("/withdrawal/order/check", async (req, res) => {
    try {
      log.log("Raw body:", req.body.toString('utf8'));

      const params = apiObj.parseCallbackParams(req.body);
      apiObj.verifyRiskCallbackSignature(params);
      console.log('VerifyRiskRSAsignature success');

      const timestamp = Math.floor(Date.now() / 1000).toString();

      const rsp = {
        code: "0",
        timestamp: timestamp,
        message: "",
        sign: "",
      };

      let clientSign, signErr;
      try {
        clientSign = await apiObj.signClient(params);
      } catch (e) {
        signErr = e;
      }

      if (signErr) {
        log.warn("api_obj.GenerateRSASignature fail, err %s", signErr);
        return res
          .status(500)
          .json({ message: "GenerateRSASignature fail " + signErr });
      }

      rsp.sign = clientSign;
      if (params.signType === 'SHA256withRSA') {
        rsp.signType = 'SHA256withRSA';
      }

      log.info("VerifyRSAsignature success.");
      return res.status(200).json(rsp);
    } catch (e) {
      log.warn("Error: %s", e);
      return res.status(400).json({ message: e.message });
    }
  });

  app.listen(9003, () => {
    log.log("Server running on port 9003");
  });
}

if (require.main === module) {
  main();
}

