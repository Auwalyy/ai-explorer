import { sources } from './index';
import { validateCurriculum } from './validate';

// Usage: npm run curriculum:validate -- [from] [to]
const [from, to] = process.argv.slice(2).map(Number);
const range = from ? ([from, to || from] as [number, number]) : undefined;
const { issues, stats } = await validateCurriculum(sources, range ? { range } : {});
console.log(stats);
if (issues.length) { console.error(`${issues.length} problem(s):\n- ${issues.join('\n- ')}`); process.exit(1); }
console.log('Curriculum is valid.');
