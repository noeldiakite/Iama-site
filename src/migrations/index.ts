import * as migration_20261117_215535_initial from './20261117_215535_initial';
import * as migration_20261215_123434_stockage_blob from './20261215_123434_stockage_blob';

export const migrations = [
  {
    up: migration_20261117_215535_initial.up,
    down: migration_20261117_215535_initial.down,
    name: '20261117_215535_initial',
  },
  {
    up: migration_20261215_123434_stockage_blob.up,
    down: migration_20261215_123434_stockage_blob.down,
    name: '20261215_123434_stockage_blob'
  },
];
