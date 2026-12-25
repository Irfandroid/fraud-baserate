import test from 'node:test';
import assert from 'node:assert/strict';
import mod from '../../docs/lab/fraud-baserate.js';

const defaults = () => Object.fromEntries(mod.inputs.map((i) => [i.key, i.value]));
const metric = (out, label) => out.metrics.find((m) => m.label === label);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

test('default: PPV 9,0%, TP 99, FP 999, biaya $5.990', () => {
  const out = mod.compute(defaults());
  assert.equal(out.primary.display, '9,0%');
  assert.equal(metric(out, 'Alert per 100.000 transaksi').display, '1.098');
  assert.equal(metric(out, 'True positive').display, '99');
  assert.equal(metric(out, 'False positive').display, '999');
  assert.equal(metric(out, 'Fraud lolos (FN)').display, '1');
  assert.equal(metric(out, 'Ekspektasi biaya / 100.000 transaksi').display, '$5.990');
  assert.deepEqual(out.bars.map((b) => b.label), ['True positive', 'False positive']);
  near(out.bars[0].value, 99);
  near(out.bars[1].value, 999);
  assert.match(out.verdict, /91%/);
  assert.match(out.verdict, /0,172%/);
  assert.ok(out.caveats.length >= 1);
});

test('invarian: PPV naik saat prevalensi naik', () => {
  const ppv = (prevalence) => {
    const out = mod.compute({ ...defaults(), prevalence });
    const tp = out.bars[0].value;
    const fp = out.bars[1].value;
    return tp / (tp + fp);
  };
  const values = [0.01, 0.1, 1, 5].map(ppv);
  for (let i = 1; i < values.length; i += 1) assert.ok(values[i] > values[i - 1]);
});

test('batas: sensitivity 100% dan specificity 100% memberi PPV 100%', () => {
  const out = mod.compute({ ...defaults(), sensitivity: 100, specificity: 100 });
  assert.equal(out.primary.display, '100,0%');
  near(out.bars[0].value, 100);
  near(out.bars[1].value, 0);
  assert.equal(out.bars[1].display, '0');
});

test('tepi: alerts nol dan specificity 99,9/100 tetap finite', () => {
  const zero = mod.compute({ ...defaults(), prevalence: 0, sensitivity: 50, specificity: 100 });
  assert.equal(zero.primary.display, '0,0%');
  assert.ok(Number.isFinite(zero.bars[0].value));
  assert.ok(Number.isFinite(zero.bars[1].value));
  assert.ok(!JSON.stringify(zero).includes('NaN'));
  for (const prevalence of [0.01, 0.1, 5]) {
    for (const specificity of [99.9, 100]) {
      for (const sensitivity of [50, 99, 100]) {
        const out = mod.compute({ ...defaults(), prevalence, sensitivity, specificity });
        assert.ok(out.bars.every((b) => Number.isFinite(b.value) && b.value >= 0));
        assert.ok(out.primary.display.length > 0);
        assert.ok(out.metrics.every((m) => m.display.length > 0));
        assert.ok(!JSON.stringify(out).includes('NaN'));
        assert.ok(!JSON.stringify(out).includes('Infinity'));
      }
    }
  }
});

test('batas: semua kombinasi ekstrem finite', () => {
  const prevalences = [0.01, 0.1, 5];
  const sensitivities = [50, 99, 100];
  const specificities = [90, 99, 99.9];
  const alertCosts = [1, 50];
  const missCosts = [50, 5000];
  for (const prevalence of prevalences) {
    for (const sensitivity of sensitivities) {
      for (const specificity of specificities) {
        for (const alertCost of alertCosts) {
          for (const missCost of missCosts) {
            const out = mod.compute({ prevalence, sensitivity, specificity, alertCost, missCost });
            assert.ok(out.bars.every((b) => Number.isFinite(b.value) && b.value >= 0));
            assert.ok(Number.isFinite(out.bars[0].value + out.bars[1].value));
            assert.ok(out.primary.display.length > 0);
            assert.ok(out.metrics.every((m) => m.display.length > 0));
            assert.ok(out.bars.every((b) => b.display.length > 0));
            assert.ok(out.verdict.length > 0);
            assert.ok(out.caveats.length >= 1);
            assert.ok(!JSON.stringify(out).includes('NaN'));
            assert.ok(!JSON.stringify(out).includes('Infinity'));
          }
        }
      }
    }
  }
});

test('metadata dan input sesuai kontrak', () => {
  assert.equal(mod.id, 'fraud-baserate');
  assert.equal(mod.n, 8);
  assert.equal(mod.category, 'Risk');
  assert.equal(mod.sourceClaim, 'Fraud detection: The base-rate maths most candidates overlook');
  assert.ok(mod.inputs.length >= 2 && mod.inputs.length <= 5);
  const keys = mod.inputs.map((i) => i.key);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.every((k) => /^[a-z][a-zA-Z0-9]*$/.test(k)));
  for (const input of mod.inputs) {
    assert.ok(input.value >= input.min && input.value <= input.max, input.key);
    assert.ok(Math.abs((input.value - input.min) / input.step - Math.round((input.value - input.min) / input.step)) < 1e-9, input.key);
  }
});
