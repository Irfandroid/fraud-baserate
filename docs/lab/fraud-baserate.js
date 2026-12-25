const fmt = (x, d = 0) =>
  x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });

const fmtMax = (x, d = 1) =>
  x.toLocaleString('id-ID', { maximumFractionDigits: d });

const N = 100000;

const read = (v, keys, fallback) => {
  for (const key of keys) {
    if (v[key] !== undefined && v[key] !== null && v[key] !== '') return Number(v[key]);
  }
  return fallback;
};

export default {
  id: 'fraud-baserate',
  n: 8,
  title: 'Fraud detection: matematika base-rate',
  category: 'Risk',
  sourceClaim: 'Fraud detection: The base-rate maths most candidates overlook',
  question: 'Berapa persen alert fraud yang benar-benar fraud pada prevalensi tertentu?',
  formula:
    'per 100.000 transaksi: TP = N x prevalensi x sensitivity; FP = N x (1 - prevalensi) x (1 - specificity)\n' +
    'PPV = TP / (TP + FP); biaya = (TP + FP) x biaya_alert + FN x biaya_lolos',
  inputs: [
    { key: 'prevalence', label: 'Prevalensi fraud', unit: '%', min: 0.01, max: 5, step: 0.01, value: 0.1 },
    { key: 'sensitivity', label: 'Sensitivity', unit: '%', min: 50, max: 100, step: 0.1, value: 99 },
    { key: 'specificity', label: 'Specificity', unit: '%', min: 90, max: 99.9, step: 0.1, value: 99 },
    { key: 'alertCost', label: 'Biaya per alert', unit: 'USD', min: 1, max: 50, step: 1, value: 5 },
    { key: 'missCost', label: 'Biaya per fraud lolos', unit: 'USD', min: 50, max: 5000, step: 50, value: 500 }
  ],
  compute(v) {
    const prevalencePct = read(v, ['prevalence', 'prevalence_pct'], 0.1);
    const sensitivityPct = read(v, ['sensitivity'], 99);
    const specificityPct = read(v, ['specificity'], 99);
    const alertCost = read(v, ['alertCost', 'alert_cost'], 5);
    const missCost = read(v, ['missCost', 'miss_cost'], 500);

    const p = prevalencePct / 100;
    const sensitivity = sensitivityPct / 100;
    const specificity = specificityPct / 100;

    const tp = N * p * sensitivity;
    const fn = N * p * (1 - sensitivity);
    const fp = N * (1 - p) * (1 - specificity);
    const alerts = tp + fp;
    const ppv = alerts > 0 ? tp / alerts : 0;
    const cost = alerts * alertCost + fn * missCost;

    const falseAlertPct = alerts > 0 ? (fp / alerts) * 100 : 0;
    const fpPerTp = tp > 0 ? fp / tp : 0;
    const ulbSentence =
      'Untuk dataset ULB Credit Card Kaggle (0,172% fraud), pakai prevalensi 0,172%; default modul tetap 0,1%.';

    let verdict;
    if (alerts === 0) {
      verdict = `Tidak ada alert pada 100.000 transaksi, sehingga PPV didefinisikan 0% dan base rate tidak dapat dinilai. ${ulbSentence}`;
    } else if (falseAlertPct >= 50) {
      verdict = `Pada prevalensi ${fmtMax(prevalencePct, 2)}%, model ${fmtMax(sensitivityPct, 1)}%/${fmtMax(specificityPct, 1)}% salah pada ${fmtMax(falseAlertPct, 0)}% alert (${fmtMax(fpPerTp, 1)} false positive per true positive) karena base rate rendah mendominasi presisi. ${ulbSentence}`;
    } else {
      verdict = `Pada prevalensi ${fmtMax(prevalencePct, 2)}%, model ${fmtMax(sensitivityPct, 1)}%/${fmtMax(specificityPct, 1)}% memberi presisi ${fmtMax(ppv * 100, 1)}% dengan ${fmtMax(fpPerTp, 1)} false positive per true positive; base rate dan specificity menentukan hasil ini. ${ulbSentence}`;
    }

    return {
      primary: { label: 'Presisi alert (PPV)', display: `${fmt(ppv * 100, 1)}%` },
      metrics: [
        { label: 'Alert per 100.000 transaksi', display: fmtMax(alerts, 1) },
        { label: 'True positive', display: fmtMax(tp, 1) },
        { label: 'False positive', display: fmtMax(fp, 1) },
        { label: 'Fraud lolos (FN)', display: fmtMax(fn, 1) },
        { label: 'Ekspektasi biaya / 100.000 transaksi', display: `$${fmtMax(cost, 2)}` }
      ],
      bars: [
        { label: 'True positive', value: tp, display: fmtMax(tp, 1) },
        { label: 'False positive', value: fp, display: fmtMax(fp, 1) }
      ],
      verdict,
      caveats: [
        'Mengasumsikan transaksi independen dan sensitivity/specificity terkalibrasi serta konstan.',
        'Label biner fraud/tidak; biaya linear per alert dan per fraud yang lolos, tanpa investigasi bertingkat.',
        'Tidak menghitung friksi pelanggan akibat alert palsu maupun kerugian/chargeback dari fraud yang tertangkap.',
        'Dataset ULB Credit Card Kaggle: 284.807 transaksi, 492 fraud (0,172%); default modul tetap 0,1% agar efek base rate terlihat.'
      ]
    };
  }
};
