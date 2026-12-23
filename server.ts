import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyseInput } from './src/safein/analyser.ts';
import { verifyEntitiesBeforeReport } from './src/safein/verifyEntity.ts';
import { CATEGORY_META, type ScamCategoryId, type Verdict } from './src/safein/rules.ts';
import { TEST_CASES } from './src/safein/testCases.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface RawBenchRecord {
  id: string;
  cohort: 'safe' | 'suspicious' | 'high_risk';
  category: ScamCategoryId;
  subtype: string;
  expectedVerdict: Verdict;
  isScam: boolean;
  label: string;
  input: string;
  notes: string;
}

const benchmarkPath = path.resolve(__dirname, 'src/data/benchmarkRecords.json');
const INDEPENDENT_DATA: RawBenchRecord[] = JSON.parse(fs.readFileSync(benchmarkPath, 'utf8'));

function runServerBenchmark(suite: 'independent' | 'builtin' | 'combined') {
  const builtin: RawBenchRecord[] = TEST_CASES.map((tc) => ({
    id: `BI-${tc.id}`,
    cohort: tc.expectedVerdict,
    category: tc.category,
    subtype: 'in_repo_suite',
    expectedVerdict: tc.expectedVerdict,
    isScam: tc.isScam,
    label: tc.label,
    input: tc.input,
    notes: 'Original test case from thefallenmaster/safein repository.',
  }));
  const records =
    suite === 'builtin'
      ? builtin
      : suite === 'combined'
        ? [...INDEPENDENT_DATA, ...builtin]
        : INDEPENDENT_DATA;

  const start = performance.now();
  const confusion: Record<Verdict, Record<Verdict, number>> = {
    safe: { safe: 0, suspicious: 0, high_risk: 0 },
    suspicious: { safe: 0, suspicious: 0, high_risk: 0 },
    high_risk: { safe: 0, suspicious: 0, high_risk: 0 },
  };
  let exact = 0;
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  const byCategory: Record<string, { label: string; total: number; exact: number; binaryOk: number }> = {};

  for (const r of records) {
    const res = analyseInput(r.input);
    confusion[r.expectedVerdict][res.verdict]++;
    const isExact = r.expectedVerdict === res.verdict;
    const predPos = res.verdict !== 'safe';
    const isBin = r.isScam === predPos;
    if (isExact) exact++;
    if (r.isScam && predPos) tp++;
    else if (!r.isScam && !predPos) tn++;
    else if (!r.isScam && predPos) fp++;
    else fn++;

    const cat = byCategory[r.category] ?? {
      label: CATEGORY_META[r.category]?.shortLabel ?? r.category,
      total: 0,
      exact: 0,
      binaryOk: 0,
    };
    cat.total++;
    if (isExact) cat.exact++;
    if (isBin) cat.binaryOk++;
    byCategory[r.category] = cat;
  }

  const durationMs = Number((performance.now() - start).toFixed(2));
  const total = records.length;
  const pct = (n: number, d: number) => (d > 0 ? Number(((n / d) * 100).toFixed(2)) : 0);
  const precisionPct = pct(tp, tp + fp);
  const recallPct = pct(tp, tp + fn);
  const f1Pct =
    precisionPct + recallPct > 0
      ? Number(((2 * precisionPct * recallPct) / (precisionPct + recallPct)).toFixed(2))
      : 0;

  return {
    suite,
    engineVersion: '2.0.0',
    total,
    durationMs,
    avgLatencyMs: Number((durationMs / Math.max(1, total)).toFixed(3)),
    exactMatches: exact,
    exactAccuracyPct: pct(exact, total),
    binaryCorrect: tp + tn,
    binaryAccuracyPct: pct(tp + tn, total),
    precisionPct,
    recallPct,
    specificityPct: pct(tn, tn + fp),
    f1Pct,
    fprPct: pct(fp, fp + tn),
    fnrPct: pct(fn, fn + tp),
    tp,
    tn,
    fp,
    fn,
    confusion,
    byCategory: Object.entries(byCategory).map(([key, v]) => ({
      key,
      ...v,
      exactPct: pct(v.exact, v.total),
      binaryPct: pct(v.binaryOk, v.total),
    })),
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      engine: 'safein-heuristic-v2',
      engineVersion: '2.0.0',
      datasetSize: INDEPENDENT_DATA.length,
    });
  });

  app.post('/api/analyse', async (req: Request, res: Response) => {
    const input = req.body?.input;
    const liveDns = Boolean(req.body?.liveDns);
    if (typeof input !== 'string') {
      res.status(400).json({ error: 'Field "input" must be a string.' });
      return;
    }
    if (input.length > 20000) {
      res.status(413).json({ error: 'Input exceeds maximum length of 20,000 characters.' });
      return;
    }
    const result = analyseInput(input);
    const verification = await verifyEntitiesBeforeReport(result, { liveDns });
    res.json({ ...result, verification });
  });

  app.post('/api/verify', async (req: Request, res: Response) => {
    const input = req.body?.input;
    const liveDns = req.body?.liveDns !== false;
    if (typeof input !== 'string') {
      res.status(400).json({ error: 'Field "input" must be a string.' });
      return;
    }
    if (input.length > 20000) {
      res.status(413).json({ error: 'Input exceeds maximum length of 20,000 characters.' });
      return;
    }
    const result = analyseInput(input);
    const verification = await verifyEntitiesBeforeReport(result, { liveDns });
    res.json({
      inputType: result.inputType,
      verdict: result.verdict,
      riskScore: result.riskScore,
      verification,
    });
  });

  app.post('/api/analyse/batch', async (req: Request, res: Response) => {
    const inputs = req.body?.inputs;
    if (!Array.isArray(inputs)) {
      res.status(400).json({ error: 'Field "inputs" must be an array of strings.' });
      return;
    }
    if (inputs.length > 2000) {
      res.status(413).json({ error: 'Batch size exceeds maximum of 2,000 items.' });
      return;
    }
    const start = performance.now();
    const results = await Promise.all(
      inputs.map(async (item) => {
        if (typeof item !== 'string') {
          return { error: 'Item must be a string' };
        }
        const analysis = analyseInput(item.slice(0, 20000));
        const verification = await verifyEntitiesBeforeReport(analysis, { liveDns: false });
        return { ...analysis, verification };
      })
    );
    const durationMs = Number((performance.now() - start).toFixed(2));
    res.json({ count: results.length, durationMs, results });
  });

  app.get('/api/benchmark', (req: Request, res: Response) => {
    const rawSuite = String(req.query.suite ?? 'independent');
    const suite: 'independent' | 'builtin' | 'combined' =
      rawSuite === 'builtin' || rawSuite === 'combined' ? rawSuite : 'independent';
    res.json(runServerBenchmark(suite));
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`SafeIn Audit server running on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
