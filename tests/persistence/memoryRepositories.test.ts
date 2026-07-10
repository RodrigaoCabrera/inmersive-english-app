import { createMemoryRepositories } from '../../src/persistence/memory/MemoryRepositories';
import { describeRepositoryContract } from './repositoryContract';

describeRepositoryContract('memory', () =>
  Promise.resolve(createMemoryRepositories()),
);
