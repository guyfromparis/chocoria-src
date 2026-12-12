const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

async function prepareIcon() {
  const source = path.join(__dirname, "launcher-icon.png");
  const outputDirectory = path.join(__dirname, "generated-icons");
  const output = path.join(outputDirectory, "launcher-icon.png");

  await fs.mkdir(outputDirectory, { recursive: true });
  const icon = await sharp(source).resize(256, 256).png().toBuffer();
  await fs.writeFile(output, icon);
}

prepareIcon().catch((error) => {
  console.error("Could not prepare launcher icon.", error);
  process.exitCode = 1;
});
