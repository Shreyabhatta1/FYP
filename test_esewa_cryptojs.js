const CryptoJS = require("crypto-js");

const secret = "8gBm/:&EnhH.1/q(";
const message = "total_amount=100,transaction_uuid=11-201-13,product_code=EPAYTEST";
const hash = CryptoJS.HmacSHA256(message, secret);
const hashInBase64 = CryptoJS.enc.Base64.stringify(hash);

console.log("CryptoJS Calculated:", hashInBase64);
console.log("Expected:           4Ov7pCI1zIOdwtV2BRMUNjz1upIlT/COTxfLhWvVurE=");
console.log("Match:", hashInBase64 === "4Ov7pCI1zIOdwtV2BRMUNjz1upIlT/COTxfLhWvVurE=");
