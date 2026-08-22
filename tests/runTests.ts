import { runFusionTests } from './fusion.test';
import { runFeatureCalculationTests } from './featureCalculations.test';

console.log('=====================================================');
console.log(' ACADEMIC SUITE: UNIT TESTS & VALIDATION BENCHMARK   ');
console.log('=====================================================');

const fusionRes = runFusionTests();
const featureRes = runFeatureCalculationTests();

const totalPassed = fusionRes.passed + featureRes.passed;
const totalFailed = fusionRes.failed + featureRes.failed;

console.log('\n-----------------------------------------------------');
console.log(` SUMMARY: ${totalPassed} PASSED, ${totalFailed} FAILED`);
console.log('-----------------------------------------------------');

if (totalFailed > 0) {
  console.error('Test failures detected:');
  fusionRes.errors.forEach(e => console.error(' - ' + e));
  featureRes.errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('✓ All Unit Tests and Mathematical Assertions Passed Successfully!');
  process.exit(0);
}
