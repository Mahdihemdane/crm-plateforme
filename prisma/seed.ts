import { PrismaClient } from "@prisma/client";
import { createDemoSeedState } from "../src/lib/repository/demo-seed";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const seed = createDemoSeedState();

  for (const org of seed.organizations) {
    await prisma.organization.upsert({
      where: { id: org.id },
      update: { name: org.name, plan: org.plan },
      create: {
        id: org.id,
        name: org.name,
        slug: org.slug,
        plan: org.plan,
      },
    });
  }

  for (const user of seed.users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { name: user.name },
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash: user.passwordHash,
      },
    });
  }

  for (const member of seed.memberships) {
    await prisma.membership.upsert({
      where: {
        userId_organizationId: {
          userId: member.userId,
          organizationId: member.organizationId,
        },
      },
      update: { role: member.role },
      create: {
        id: member.id,
        userId: member.userId,
        organizationId: member.organizationId,
        role: member.role,
      },
    });
  }

  console.log("Base PostgreSQL initialisée avec les données de démonstration.");
}

main()
  .catch((error) => {
    console.error("Erreur lors du seed Prisma :", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
