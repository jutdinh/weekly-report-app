const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function seedSupportUser() {
  const email = process.env.SUPPORT_EMAIL.toLowerCase().trim();
  const plainPassword = process.env.SUPPORT_PASSWORD;
  const name = process.env.SUPPORT_NAME;
  const username = process.env.SUPPORT_NAME;

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS);
  const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

  await User.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        name,
        username,
        email,
        password: hashedPassword,
        role: "admin",
        defaultGroup: "Support",
        defaultRecipient: "",
        isActive: true,
      },
    },
    { upsert: true, new: true },
  );

  console.log(`[Seed] Support account ready: ${name} (${email})`);
}

module.exports = { seedSupportUser };
