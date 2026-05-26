const crypto = require("crypto");

const secret = "8gBm/:&EnhH.1/q(";
const message = "total_amount=100,transaction_uuid=11-201-13,product_code=EPAYTEST";
const hash = crypto.createHmac("sha256", secret).update(message).digest("base64");

console.log("Calculated:", hash);
console.log("Expected:  4Ov7pCI1zIOdwtV2BRMUNjz1upIlT/COTxfLhWvVurE=");
console.log("Match:", hash === "4Ov7pCI1zIOdwtV2BRMUNjz1upIlT/COTxfLhWvVurE=");
