const crypto = require("crypto");

const secret = "8gBm/:&EnhH.1/q("; // With parenthesis
const message = "total_amount=850,transaction_uuid=ORDER-86f91881-1212,product_code=EPAYTEST";
const hash = crypto.createHmac("sha256", secret).update(message).digest("base64");

console.log("Calculated (With Paren):", hash);
console.log("User Signature:        ", "gkJk/zuBVEPm1lbhenb9fT3ur0D0nLStj6LJykpk4js=");
console.log("Match:", hash === "gkJk/zuBVEPm1lbhenb9fT3ur0D0nLStj6LJykpk4js=");
