const crypto = require("crypto");

const secret = "8gBm/:&EnhH.1/q(";
const message = "110,241028,EPAYTEST";
const hash = crypto.createHmac("sha256", secret).update(message).digest("base64");

console.log("Calculated (values only):", hash);
console.log("Expected:  i94zsd3oXF6ZsSr/kGqT4sSzYQzjj1W/waxjWyRwaME=");
