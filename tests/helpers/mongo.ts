import { MongoMemoryServer } from 'mongodb-memory-server';
/** One database server for the run; each test file uses its own database on it. */
export default async function setup() {
  const m = await MongoMemoryServer.create();
  process.env.TEST_MONGO = m.getUri();
  return () => m.stop();
}
