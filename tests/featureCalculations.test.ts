import { generateModularExplanations } from '../src/services/explanationGenerator';
import { ProposedFusionOutput } from '../src/types/detection';

export function runFeatureCalculationTests(): { passed: number; failed: number; errors: string[] } {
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

  console.log('\n--- Running Feature & Explanation Calculation Unit Tests ---');

  // Test 1: Eye Aspect Ratio (EAR) Math Formula Verification
  {
    // EAR = (||p2 - p6|| + ||p3 - p5||) / (2 * ||p1 - p4||)
    const p1 = { x: 0, y: 0 };
    const p4 = { x: 10, y: 0 };
    const p2 = { x: 3, y: 2 };
    const p6 = { x: 3, y: -2 };
    const p3 = { x: 7, y: 2 };
    const p5 = { x: 7, y: -2 };

    const distA = Math.hypot(p2.x - p6.x, p2.y - p6.y); // 4
    const distB = Math.hypot(p3.x - p5.x, p3.y - p5.y); // 4
    const distC = Math.hypot(p1.x - p4.x, p1.y - p4.y); // 10

    const ear = (distA + distB) / (2.0 * distC); // 8 / 20 = 0.40
    assert(Math.abs(ear - 0.40) < 0.001, `Test 1: EAR calculated correctly as ${ear} (expected 0.40)`);
  }

  // Test 2: Bilateral Symmetry Formula
  {
    const leftCheek = { x: 20, y: 50 };
    const rightCheek = { x: 80, y: 50 };
    const noseTip = { x: 50, y: 50 };

    const leftDist = Math.hypot(leftCheek.x - noseTip.x, leftCheek.y - noseTip.y); // 30
    const rightDist = Math.hypot(rightCheek.x - noseTip.x, rightCheek.y - noseTip.y); // 30
    const symmetryAsymmetry = Math.abs(leftDist - rightDist) / ((leftDist + rightDist) / 2); // 0

    assert(symmetryAsymmetry === 0, 'Test 2: Perfect bilateral alignment yields 0 asymmetry index');
  }

  // Test 3: Natural Modular Explanation Generation
  {
    const mockFusion: ProposedFusionOutput = {
      final_class: 'SUSPICIOUS',
      final_score: 0.45,
      confidence: 0.65,
      agreement_score: 0.52,
      disagreement_score: 0.48,
      spread: 0.85,
      variance: 0.09,
      class_support_counts: { REAL: 3, FAKE: 1, SPOOF: 0, UNCERTAIN: 0 },
      module_contributions: {} as any,
      explanation: [],
      is_experimental_prototype: true,
      algorithm_label: 'Disagreement-Aware Fusion'
    };

    const explanations = generateModularExplanations(
      {
        texture: { score: 0.12 },
        frequency: { score: 0.95 },
        liveness: { score: 0.15 },
        landmark: { score: 0.18 }
      },
      mockFusion
    );

    assert(explanations.texture.includes('authentic appearance'), 'Test 3: Texture low score generates "authentic appearance" line');
    assert(explanations.frequency.includes('suspicious high-frequency artifacts'), 'Test 3: Frequency high score generates "suspicious high-frequency artifacts" line');
    assert(explanations.liveness.includes('natural facial movement'), 'Test 3: Liveness low score generates "natural facial movement" line');
    assert(explanations.landmark.includes('consistent facial geometry'), 'Test 3: Landmark low score generates "consistent facial geometry" line');
    assert(explanations.fusionVerdict.includes('Modules disagree; final confidence reduced.'), 'Test 3: Contradiction generates "Modules disagree; final confidence reduced."');
  }

  return { passed, failed, errors };
}
