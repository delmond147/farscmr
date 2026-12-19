/**
 * Secure CLI Administrator Password Setup & Recovery Tool
 *
 * Usage:
 *   npm run admin:reset-password -- --email admin@example.com --password "YourStrongPassword123!"
 *
 * Updates the admin password (or creates the admin user if it does not yet exist)
 * and immediately revokes all active AdminSession records for that user.
 */
import { prisma } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth";

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return undefined;
}

async function main() {
  const email = (parseArg("--email") || process.env.ADMIN_SEED_EMAIL || "")
    .trim()
    .toLowerCase();
  const password = parseArg("--password") || "";

  if (!email || !email.includes("@")) {
    console.error("Error: Provide a valid --email address.");
    process.exit(1);
  }
  if (password.length < 10) {
    console.error("Error: Provide a --password of at least 10 characters.");
    process.exit(1);
  }

  const passwordHash = hashPassword(password);
  const user = await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      name: "Site Administrator",
      passwordHash,
    },
  });

  const revoked = await prisma.adminSession.deleteMany({
    where: { userId: user.id },
  });

  console.log(`Admin credentials updated for ${user.email}.`);
  console.log(`Revoked ${revoked.count} active session(s).`);
}

main()
  .catch((err) => {
    console.error("Failed to reset admin password:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
