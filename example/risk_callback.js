const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const yaml = require("js-yaml");
const path = require("path");
const log = require("console");

const { CryptoPaySDK } = require('..');
const { RSAApi } = require('../api/api_rsa');
const { toStringMap } = require('../rsa_utils/rsa_utils');


function main() {
  log.log("Starting Risk server...");

  const conf = yaml.load(fs.readFileSync('config.yaml', 'utf8'));

  const apiObj = new CryptoPaySDK({
      apiKey: conf.ApiKey,
      apiSecret: conf.ApiSecret,
      platformPubKey: conf.PlatformPubKey,
      platformRiskPubKey: conf.PlatformRiskPubKey,
      rsaPrivateKey: conf.RsaPrivateKey,
    });

  const app = express();
  app.use(bodyParser.json());

  app.post("/withdrawal/order/check", async (req, res) => {
    try {
      const body = req.body;
      log.log("Raw JSON:", JSON.stringify(body));

      const reqObj = body;

      const rsa = new RSAApi(apiObj.sdk);
      const mapObj = toStringMap(JSON.stringify(body));
      await rsa.verifyRiskRSAsignature(mapObj, reqObj.sign);
      console.log('VerifyRiskRSAsignature success');

      const timestamp = Math.floor(Date.now() / 1000).toString();

      const rsp = {
        code: "0",
        timestamp: timestamp,
        message: "",
        sign: "",
      };

      const jStr = JSON.stringify(reqObj);
      const reqMapObj = toStringMap(jStr);

      let clientSign, signErr;
      try {
        clientSign = await apiObj.signClient(reqMapObj);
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

