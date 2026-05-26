const crypto = require("crypto");

const secret = "8gBm/:&EnhH.1/q(";
const message = "total_amount=110,transaction_uuid=241028,product_code=EPAYTEST";
const hash = crypto.createHmac("sha256", secret).update(message).digest("base64");

console.log("Calculated:", hash);
console.log("Expected:  i94zsd3oXF6ZsSr/kGqT4sSzYQzjj1W/waxjWyRwaME=");
console.log("Match:", hash === "i94zsd3oXF6ZsSr/kGqT4sSzYQzjj1W/waxjWyRwaME=");
