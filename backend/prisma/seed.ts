import { prisma } from "../src/config/prisma";

async function main() {
  // Add development seed data here when the initial product data is defined.
  console.info("Seed concluído (sem dados iniciais). ");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());

