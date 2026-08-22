import { DisagreementAwareFusionEngine } from '../src/services/fusionEngine';
import { ProposedFusionOutput } from '../src/types/detection';

export function runFusionTests(): { passed: number; failed: number; errors: string[] } {
  let passed = 0;
  let failed = 0;
  const errors: string[] = [];

  function assert(condition: boolean, msg: string) {
    if (condition) {
      passed++;
      console.log(`  ✓ ${msg}`);
    } else {
      failed++;
      errors.push(msg);
      console.error(`  ✗ FAIL: ${msg}`);
    }
  }

  console.log('\n--- Running Disagreement-Aware Fusion Unit Tests ---');

  // Test 1: Genuine Live Consensus
  {
    const result: ProposedFusionOutput = DisagreementAwareFusionEngine.evaluate(
      { score: 0.12, confidence: 0.90, status: 'GENUINE' },
      { score: 0.14, confidence: 0.92, status: 'GENUINE' },
      { score: 0.10, confidence: 0.88, status: 'GENUINE' },
      { score: 0.13, confidence: 0.85, status: 'GENUINE' }
    );

    assert(result.final_class === 'LIVE / AUTHENTIC', 'Test 1: Genuine live sample produces LIVE / AUTHENTIC');
    assert(result.final_score < 0.25, 'Test 1: Genuine final score is below 0.25');
    assert(result.agreement_score >= 0.70, 'Test 1: Agreement score is high (>= 0.70)');
    assert(result.disagreement_score < 0.30, 'Test 1: Disagreement score is low (< 0.30)');
    assert(result.class_support_counts.REAL === 4, 'Test 1: All 4 modules support REAL');
  }

  // Test 2: Deepfake Consensus
  {
    const result: ProposedFusionOutput = DisagreementAwareFusionEngine.evaluate(
      { score: 0.88, confidence: 0.90, status: 'ANOMALOUS' },
      { score: 0.92, confidence: 0.95, status: 'ANOMALOUS' },
      { score: 0.78, confidence: 0.85, status: 'ANOMALOUS' },
      { score: 0.84, confidence: 0.88, status: 'ANOMALOUS' }
    );

    assert(result.final_class === 'DEEPFAKE / MANIPULATED', 'Test 2: Concordant deepfake anomaly produces DEEPFAKE / MANIPULATED');
    assert(result.final_score > 0.75, 'Test 2: Final composite score > 0.75');
    assert(result.class_support_counts.FAKE >= 2, 'Test 2: FAKE support count is dominant');
  }

  // Test 3: Presentation Attack (Spoof) Consensus
  {
    const result: ProposedFusionOutput = DisagreementAwareFusionEngine.evaluate(
      { score: 0.82, confidence: 0.88, status: 'ANOMALOUS' },
      { score: 0.75, confidence: 0.85, status: 'ANOMALOUS' },
      { score: 0.95, confidence: 0.92, status: 'ANOMALOUS' },
      { score: 0.70, confidence: 0.80, status: 'ANOMALOUS' }
    );

    assert(
      result.final_class === 'PRESENTATION_ATTACK / SPOOF' || result.final_class === 'DEEPFAKE / MANIPULATED',
      'Test 3: High spoof/liveness failure flags as attack'
    );
  }

  // Test 4: Critical Contradiction / Disagreement Scenario (Majority REAL, Frequency strongly FAKE)
  {
    const result: ProposedFusionOutput = DisagreementAwareFusionEngine.evaluate(
      { score: 0.10, confidence: 0.90, status: 'GENUINE' },
      { score: 0.95, confidence: 0.95, status: 'ANOMALOUS' }, // Frequency strongly disagrees
      { score: 0.12, confidence: 0.88, status: 'GENUINE' },
      { score: 0.14, confidence: 0.85, status: 'GENUINE' }
    );

    assert(result.final_class === 'SUSPICIOUS', 'Test 4: Contradicting single module forces final_class = SUSPICIOUS');
    assert(result.disagreement_score > 0.40, 'Test 4: Disagreement score is elevated (> 0.40)');
    assert(result.class_support_counts.REAL === 3, 'Test 4: 3 modules support REAL');
    assert(result.class_support_counts.FAKE === 1, 'Test 4: 1 module supports FAKE');
    assert(result.variance > 0.05, 'Test 4: Inter-modality variance is high (> 0.05)');
  }

  // Test 5: Confidence Attenuation
  {
    const resultNoConflict = DisagreementAwareFusionEngine.evaluate(
      { score: 0.10, confidence: 0.95, status: 'GENUINE' },
      { score: 0.10, confidence: 0.95, status: 'GENUINE' },
      { score: 0.10, confidence: 0.95, status: 'GENUINE' },
      { score: 0.10, confidence: 0.95, status: 'GENUINE' }
    );

    const resultHighConflict = DisagreementAwareFusionEngine.evaluate(
      { score: 0.05, confidence: 0.95, status: 'GENUINE' },
      { score: 0.95, confidence: 0.95, status: 'ANOMALOUS' },
      { score: 0.05, confidence: 0.95, status: 'GENUINE' },
      { score: 0.95, confidence: 0.95, status: 'ANOMALOUS' }
    );

    assert(
      resultHighConflict.confidence < resultNoConflict.confidence,
      'Test 5: High disagreement attenuates calibrated confidence compared to concordant input'
    );
  }

  return { passed, failed, errors };
}
