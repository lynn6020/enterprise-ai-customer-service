import {
  Global,
  Module,
  OnModuleDestroy
} from "@nestjs/common";

import {
  DatabaseService,
  OrderRepository
} from "@enterprise/database";

const databaseProvider = {
  provide: DatabaseService,
  useFactory: () => {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured");
    }

    return new DatabaseService(connectionString);
  }
};

class DatabaseLifecycle implements OnModuleDestroy {
  constructor(
    private readonly database: DatabaseService
  ) {}

  async onModuleDestroy() {
    await this.database.close();
  }
}

@Global()
@Module({
  providers: [
    databaseProvider,
    {
      provide: OrderRepository,
      useFactory: (database: DatabaseService) => {
        return new OrderRepository(database);
      },
      inject: [DatabaseService]
    },
    {
      provide: DatabaseLifecycle,
      useFactory: (database: DatabaseService) => {
        return new DatabaseLifecycle(database);
      },
      inject: [DatabaseService]
    }
  ],
  exports: [
    DatabaseService,
    OrderRepository
  ]
})
export class DatabaseModule {}