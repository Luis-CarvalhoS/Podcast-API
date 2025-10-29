import { Global, Module } from '@nestjs/common';
import { SeedStorageService } from './seed-storage.service';

@Global()
@Module({
  providers: [SeedStorageService],
  exports: [SeedStorageService],
})
export class PersistenceModule {}
