import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as mariadbConfig } from '@prisma/orm-mariadb/config';

export default definePrismaConfig({
  orm: mariadbConfig({
    contract: './src/prisma/contract.prisma',
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
