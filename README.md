# Fraud detection: matematika base-rate

Berapa persen alert fraud yang benar-benar fraud pada prevalensi tertentu?

**Live:** <https://irfandroid.github.io/fraud-baserate/>

Bagian 8 dari 10 seri **AI System Design Lab**. Tiap desain dari post [@bhavs.ai](https://www.instagram.com/p/DhHaLqfExGo/) (18 Des 2026) berdiri sebagai repo sendiri: kalkulator statis dengan rumus terbuka, test, dan batas yang ditulis eksplisit.

> Fraud detection: The base-rate maths most candidates overlook

## Yang dihitung

```text
per 100.000 transaksi: TP = N x prevalensi x sensitivity; FP = N x (1 - prevalensi) x (1 - specificity)
PPV = TP / (TP + FP); biaya = (TP + FP) x biaya_alert + FN x biaya_lolos
```

Output default (semua input bisa digeser di halaman live):

| Besaran | Nilai default |
|---|---|
| **Presisi alert (PPV)** | **9,0%** |
| Alert per 100.000 transaksi | 1.098 |
| True positive | 99 |
| False positive | 999 |
| Fraud lolos (FN) | 1 |
| Ekspektasi biaya / 100.000 transaksi | $5.990 |

Verdict default: Pada prevalensi 0,1%, model 99%/99% salah pada 91% alert (10,1 false positive per true positive) karena base rate rendah mendominasi presisi. Untuk dataset ULB Credit Card Kaggle (0,172% fraud), pakai prevalensi 0,172%; default modul tetap 0,1%.

## Asumsi dan batas

- Mengasumsikan transaksi independen dan sensitivity/specificity terkalibrasi serta konstan.
- Label biner fraud/tidak; biaya linear per alert dan per fraud yang lolos, tanpa investigasi bertingkat.
- Tidak menghitung friksi pelanggan akibat alert palsu maupun kerugian/chargeback dari fraud yang tertangkap.
- Dataset ULB Credit Card Kaggle: 284.807 transaksi, 492 fraud (0,172%); default modul tetap 0,1% agar efek base rate terlihat.

## Jalan lokal

```bash
npm test          # node --test (Node 24 atau lebih baru)
npm run serve     # http://127.0.0.1:8787/ (PORT=xxxx untuk ganti)
```

Tanpa dependensi runtime dan tanpa build step. Halaman statis di `docs/`; GitHub Pages menyajikan `main` / `docs`.

## Struktur

```text
docs/index.html             halaman (statis, self-contained)
docs/styles.css             gaya, font lokal di docs/fonts/
docs/app.js                 render input + readout + grafik
docs/lab/fraud-baserate.js  modul: metadata, input, compute()
tests/lab/fraud-baserate.test.mjstest node:test
scripts/serve.mjs           server statis lokal
```

## Seri

01. [RAG: hybrid search, rerank, dan skala 10 juta dokumen](https://irfandroid.github.io/rag-hybrid-rerank/) ([repo](https://github.com/Irfandroid/rag-hybrid-rerank))
02. [KV cache: bottleneck yang tumbuh per token](https://irfandroid.github.io/kv-cache-budget/) ([repo](https://github.com/Irfandroid/kv-cache-budget))
03. [Agent: 10 langkah menelan 110K token](https://irfandroid.github.io/agent-context-growth/) ([repo](https://github.com/Irfandroid/agent-context-growth))
04. [Multi-agent: 90% mutu, 15x token?](https://irfandroid.github.io/multi-agent-cost/) ([repo](https://github.com/Irfandroid/multi-agent-cost))
05. [LLM gateway: 70% rute, hemat 63%](https://irfandroid.github.io/llm-gateway-routing/) ([repo](https://github.com/Irfandroid/llm-gateway-routing))
06. [Vector search 1B: 3,1 TB ke 64 GB](https://irfandroid.github.io/vector-memory-scale/) ([repo](https://github.com/Irfandroid/vector-memory-scale))
07. [Recsys: 10 juta item ke 20 rekomendasi <200 ms](https://irfandroid.github.io/recsys-latency-budget/) ([repo](https://github.com/Irfandroid/recsys-latency-budget))
08. **Fraud detection: matematika base-rate** — repo ini
09. [Prompt, RAG, fine-tune: urutan dan titik impasnya](https://irfandroid.github.io/finetune-breakeven/) ([repo](https://github.com/Irfandroid/finetune-breakeven))
10. [Eval 200 kasus bisa melewatkan drop 2 poin](https://irfandroid.github.io/eval-sample-size/) ([repo](https://github.com/Irfandroid/eval-sample-size))

## Sumber dan lisensi

- Klaim: post [@bhavs.ai](https://www.instagram.com/p/DhHaLqfExGo/), 18 Des 2026.
- Kode: MIT ([LICENSE](LICENSE)).
- Font: Space Grotesk dan IBM Plex Mono, SIL Open Font License 1.1 (file lokal di `docs/fonts/`, tanpa CDN).
