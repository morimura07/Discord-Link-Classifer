const { Jimp } = require("jimp");
const path = require("path");
const fs = require("fs");

const assetPath =
  "C:\\Users\\KJG-Smile\\.cursor\\projects\\e-2026-3-2-Discord-Server-Bot-DiscordServer\\assets\\e__2026-3-2__Discord_Server_Bot__DiscordServer_123412341234.jpg";
const destDir = __dirname;

async function main() {
  if (!fs.existsSync(assetPath)) {
    throw new Error("Asset not found: " + assetPath);
  }
  const img = await Jimp.read(assetPath);
  await img.clone().resize({ w: 16, h: 16 }).write(path.join(destDir, "icon16.png"));
  await img.clone().resize({ w: 48, h: 48 }).write(path.join(destDir, "icon48.png"));
  console.log("Created icon16.png and icon48.png");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
