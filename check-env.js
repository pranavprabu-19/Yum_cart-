
const dotenv = require('dotenv');
dotenv.config();

console.log("Checking Wallet Config:");
console.log("EMAIL:", process.env.GOOGLE_WALLET_CLIENT_EMAIL ? "Set" : "Missing");
console.log("ISSUER:", process.env.GOOGLE_WALLET_ISSUER_ID ? "Set" : "Missing");
console.log("KEY:", process.env.GOOGLE_WALLET_PRIVATE_KEY ? "Set" : "Missing");
