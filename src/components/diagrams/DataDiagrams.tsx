import { useState } from 'react';
import { computeOptimizeStats } from '../../utils/tutorUtils';

type ArchKey = 'warehouse' | 'datalake' | 'lakehouse';

const ARCH_METRICS: Record<
  ArchKey,
  {
    label: string;
    tagline: string;
    scores: Array<{ metric: string; value: number; note: string }>;
  }
> = {
  warehouse: {
    label: 'Data Warehouse',
    tagline: 'Great for clean SQL & executive BI dashboards, expensive and rigid for raw/unstructured data.',
    scores: [
      { metric: 'BI & SQL Speed', value: 94, note: 'Fast structured queries' },
      { metric: 'ACID Reliability', value: 96, note: 'Strong transactions' },
      { metric: 'Cost Efficiency at Scale', value: 38, note: 'Proprietary storage fees' },
      { metric: 'ML & Unstructured Support', value: 30, note: 'Struggles with images/logs' },
    ],
  },
  datalake: {
    label: 'Raw Data Lake',
    tagline: 'Cheap cloud storage for any file format, but brittle updates and slow dashboards without Delta.',
    scores: [
      { metric: 'BI & SQL Speed', value: 44, note: 'Small files slow scans' },
      { metric: 'ACID Reliability', value: 28, note: 'Partial writes corrupt folders' },
      { metric: 'Cost Efficiency at Scale', value: 95, note: 'Cheap ADLS / S3 storage' },
      { metric: 'ML & Unstructured Support', value: 94, note: 'Stores anything raw' },
    ],
  },
  lakehouse: {
    label: 'Databricks Lakehouse',
    tagline: 'Combines cheap open cloud object storage with Delta Lake ACID guarantees, governance, and Photon SQL.',
    scores: [
      { metric: 'BI & SQL Speed', value: 92, note: 'Photon + Z-Order skipping' },
      { metric: 'ACID Reliability', value: 95, note: '_delta_log commit protocol' },
      { metric: 'Cost Efficiency at Scale', value: 90, note: 'Open Parquet on ADLS Gen2' },
      { metric: 'ML & Unstructured Support', value: 96, note: 'One copy for SQL + ML' },
    ],
  },
};

export function LakehouseComparisonChart() {
  const [selected, setSelected] = useState<ArchKey>('lakehouse');
  const current = ARCH_METRICS[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600">Compare architecture profile:</span>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Data architecture comparison">
          {(['warehouse', 'datalake', 'lakehouse'] as ArchKey[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected === key}
              onClick={() => setSelected(key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1] ${
                selected === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {key === 'warehouse' ? 'Warehouse' : key === 'datalake' ? 'Data Lake' : 'Lakehouse'}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <div className="text-sm font-semibold text-slate-900">{current.label}</div>
          <p className="mt-0.5 text-xs text-slate-600">{current.tagline}</p>
        </div>
        <div className="space-y-3.5">
          {current.scores.map((item) => (
            <div key={item.metric} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-slate-800">{item.metric}</span>
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {item.note} · {item.value}/100
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    item.value >= 80
                      ? 'bg-[#0369a1]'
                      : item.value >= 42
                      ? 'bg-[#b45309]'
                      : 'bg-slate-400'
                  }`}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-slate-500">
          Illustrative capability profile summarizing the comparison chart presented in the tutorial.
        </p>
      </div>
    </div>
  );
}

const MAGIC_COMMANDS = [
  {
    cmd: '%python',
    where: 'Cluster Python interpreter',
    desc: 'Runs PySpark or Python code in the cell even if your notebook’s default language is SQL or Scala.',
    snippet: `%python\ndf = spark.read.format("parquet").load("abfss://silver@acct/orders/")\ndf.createOrReplaceTempView("orders_view")`,
  },
  {
    cmd: '%sql',
    where: 'Spark SQL Engine',
    desc: 'Queries temporary views or Delta tables directly with SQL and renders instant built-in charts.',
    snippet: `%sql\nSELECT region, SUM(amount) AS revenue\nFROM orders_view\nGROUP BY region\nORDER BY revenue DESC;`,
  },
  {
    cmd: '%scala',
    where: 'Cluster JVM Scala runtime',
    desc: 'Useful for typed Spark APIs or legacy enterprise transformations written in Scala.',
    snippet: `%scala\nval orders = spark.table("orders_view")\nprintln(s"Total rows: \${orders.count()}")`,
  },
  {
    cmd: '%fs',
    where: 'Distributed Storage (DBFS / ADLS)',
    desc: 'Shortcut for dbutils.fs operations like ls, cp, mv, head, and rm on cloud storage.',
    snippet: `%fs\nls abfss://bronze@datalakeacct.dfs.core.windows.net/orders/`,
  },
  {
    cmd: '%sh',
    where: 'Driver Node Linux Shell only',
    desc: 'Runs standard bash commands strictly on the Driver VM—not across Worker nodes.',
    snippet: `%sh\nls -lh /databricks/driver\npython --version`,
  },
  {
    cmd: '%md',
    where: 'Notebook Markdown renderer',
    desc: 'Adds headings, notes, tables, and architecture context right next to your code cells.',
    snippet: `%md\n### Step 2: Silver Layer Cleanup\nDeduplicates incoming order IDs and enforces positive amounts.`,
  },
];

export function MagicCommandsSwitchboard() {
  const [idx, setIdx] = useState(0);
  const current = MAGIC_COMMANDS[idx];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Databricks magic commands">
        {MAGIC_COMMANDS.map((m, i) => (
          <button
            key={m.cmd}
            type="button"
            role="tab"
            aria-selected={i === idx}
            onClick={() => setIdx(i)}
            className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1] ${
              i === idx
                ? 'border-[#0369a1] bg-[#0369a1] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {m.cmd}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
          <span className="font-semibold text-slate-900">Executes on: {current.where}</span>
          <span className="font-mono text-[11px] text-slate-500">Cell 1</span>
        </div>
        <pre className="overflow-x-auto bg-[#0f172a] p-4 font-mono text-xs leading-relaxed text-slate-100">
          <code>{current.snippet}</code>
        </pre>
        <div className="px-4 py-3 text-sm text-slate-700">{current.desc}</div>
      </div>
    </div>
  );
}

export function AutoLoaderFlowDiagram() {
  const [mode, setMode] = useState<'batch' | 'autoloader'>('autoloader');
  const [batchCount, setBatchCount] = useState(3);

  const oldFiles = 1200;
  const newFiles = batchCount;
  const filesInspected = mode === 'batch' ? oldFiles + newFiles : newFiles;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Ingestion mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'batch'}
            onClick={() => setMode('batch')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
              mode === 'batch' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Naive Directory List
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'autoloader'}
            onClick={() => setMode('autoloader')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
              mode === 'autoloader' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Auto Loader (cloudFiles)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setBatchCount((c) => (c >= 9 ? 3 : c + 3))}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          Drop +3 new files ({newFiles} arriving)
        </button>
      </div>

      <div className="diagram-grid rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs font-semibold text-slate-900">ADLS Bronze Container</div>
            <div className="mt-2 font-mono text-lg font-semibold tabular-nums text-slate-800">
              {oldFiles + newFiles} files
            </div>
            <div className="mt-1 text-[11px] text-slate-600">
              {oldFiles} previously ingested · {newFiles} brand new
            </div>
          </div>

          <div
            className={`rounded-lg border p-3.5 ${
              mode === 'autoloader'
                ? 'border-[#0369a1] bg-[#0369a1]/[0.05]'
                : 'border-[#b45309] bg-[#b45309]/[0.05]'
            }`}
          >
            <div className="text-xs font-semibold text-slate-900">
              {mode === 'autoloader' ? 'RocksDB Checkpoint State' : 'Full Folder Scan'}
            </div>
            <div className="mt-2 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {filesInspected} checked
            </div>
            <div className="mt-1 text-[11px] text-slate-700">
              {mode === 'autoloader'
                ? 'Skips all 1,200 known files instantly.'
                : 'Lists & re-checks every old file each run.'}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs font-semibold text-slate-900">Silver Delta Table</div>
            <div className="mt-2 font-mono text-lg font-semibold tabular-nums text-[#0369a1]">
              +{newFiles} ingested
            </div>
            <div className="mt-1 text-[11px] text-slate-600">
              {mode === 'autoloader'
                ? 'Schema evolution & rescue column active'
                : 'Manual dedup script required'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const DELTA_VERSIONS = [
  {
    v: 0,
    op: 'CREATE / WRITE',
    logFile: '000000.json',
    activeFiles: ['part-0001.parquet (100 rows)'],
    retiredFiles: [],
    note: 'Initial table load writes one Parquet file and logs it inside _delta_log/000000.json.',
  },
  {
    v: 1,
    op: 'INSERT (+40 rows)',
    logFile: '000001.json',
    activeFiles: ['part-0001.parquet (100 rows)', 'part-0002.parquet (40 rows)'],
    retiredFiles: [],
    note: 'Appending never edits part-0001. It simply adds part-0002 and records the addition.',
  },
  {
    v: 2,
    op: 'DELETE (oops! removed US rows)',
    logFile: '000002.json',
    activeFiles: ['part-0003.parquet (85 rows)'],
    retiredFiles: ['part-0001.parquet', 'part-0002.parquet'],
    note: 'Delta writes a replacement file without the deleted rows and marks old files removed—they remain untouched on disk!',
  },
  {
    v: 3,
    op: 'RESTORE TO VERSION AS OF 1',
    logFile: '000003.json',
    activeFiles: ['part-0001.parquet (100 rows)', 'part-0002.parquet (40 rows)'],
    retiredFiles: ['part-0003.parquet'],
    note: 'Instant rollback! Commit 000003 simply re-activates the untouched files from v1—zero data copied.',
  },
];

export function DeltaTimeTravelDiagram() {
  const [version, setVersion] = useState(1);
  const snapshot = DELTA_VERSIONS[version];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="delta-version-slider" className="text-xs font-medium text-slate-700">
          Time Travel Version:{' '}
          <span className="font-mono font-semibold tabular-nums text-[#0369a1]">v{version}</span>
        </label>
        <input
          id="delta-version-slider"
          type="range"
          min={0}
          max={3}
          step={1}
          value={version}
          onChange={(e) => setVersion(Number(e.target.value))}
          className="w-48 accent-[#0369a1] cursor-pointer"
        />
      </div>

      <div className="diagram-grid rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Transaction log timeline */}
          <div className="space-y-2">
            <div className="font-mono text-[11px] font-semibold text-slate-500">_delta_log/</div>
            {DELTA_VERSIONS.map((item) => {
              const isCurrent = item.v === version;
              const isFuture = item.v > version;
              return (
                <button
                  key={item.v}
                  type="button"
                  onClick={() => setVersion(item.v)}
                  className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#0369a1] bg-[#0369a1]/[0.06] text-slate-900 font-medium'
                      : isFuture
                      ? 'border-slate-100 bg-slate-50/40 text-slate-400'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums">{item.logFile}</span>
                  <span className="truncate pl-3 text-[11px]">{item.op}</span>
                </button>
              );
            })}
          </div>

          {/* Active vs Retired Parquet files */}
          <div className="space-y-3">
            <div>
              <div className="font-mono text-[11px] font-semibold text-[#0369a1]">
                Active Parquet files at v{version}
              </div>
              <div className="mt-1.5 space-y-1.5">
                {snapshot.activeFiles.map((file) => (
                  <div
                    key={file}
                    className="rounded-md border border-[#0369a1]/40 bg-[#0369a1]/[0.04] px-3 py-2 font-mono text-[11px] text-slate-800"
                  >
                    + {file}
                  </div>
                ))}
              </div>
            </div>

            {snapshot.retiredFiles.length > 0 && (
              <div>
                <div className="font-mono text-[11px] font-semibold text-[#b45309]">
                  Retired (kept on disk for Time Travel)
                </div>
                <div className="mt-1.5 space-y-1.5">
                  {snapshot.retiredFiles.map((file) => (
                    <div
                      key={file}
                      className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-500 line-through"
                    >
                      {file}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
        <span className="font-mono text-xs font-semibold text-slate-900">
          VERSION AS OF {version}:{' '}
        </span>
        {snapshot.note}
      </div>
    </div>
  );
}

export function OptimizeZOrderChart() {
  const [mode, setMode] = useState<'raw' | 'compacted' | 'zordered'>('zordered');
  const stats = computeOptimizeStats(mode);
  const maxLatency = 18.4;
  const maxFiles = 1200;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600">Query: WHERE customer_id = 4082</span>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Optimization mode">
          {(
            [
              { id: 'raw', label: 'Raw (Small Files)' },
              { id: 'compacted', label: 'OPTIMIZE' },
              { id: 'zordered', label: 'OPTIMIZE + Z-ORDER' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={mode === opt.id}
              onClick={() => setMode(opt.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                mode === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-slate-50 px-3 py-2.5">
            <div className="text-[11px] text-slate-500">Files Scanned</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {stats.filesScanned.toLocaleString()}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-2.5">
            <div className="text-[11px] text-slate-500">Avg File Size</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {stats.avgFileSizeMb} MB
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-2.5">
            <div className="text-[11px] text-slate-500">Data Read</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
              {stats.bytesReadGb} GB
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-2.5">
            <div className="text-[11px] text-slate-500">Query Latency</div>
            <div
              className={`mt-0.5 font-mono text-lg font-semibold tabular-nums ${
                mode === 'zordered' ? 'text-[#0369a1]' : mode === 'compacted' ? 'text-[#b45309]' : 'text-slate-900'
              }`}
            >
              {stats.queryLatencySec}s
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Relative Files Opened</span>
              <span className="font-mono text-[11px] tabular-nums text-slate-500">
                {stats.filesScanned} / {maxFiles}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#b45309] transition-all duration-300"
                style={{ width: `${Math.max(2, (stats.filesScanned / maxFiles) * 100)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Query Latency (seconds)</span>
              <span className="font-mono text-[11px] tabular-nums text-slate-500">
                {stats.queryLatencySec}s / {maxLatency}s
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#0369a1] transition-all duration-300"
                style={{ width: `${Math.max(4, (stats.queryLatencySec / maxLatency) * 100)}%` }}
              />
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">
          Illustrative benchmark showing how bin-packing compaction and Z-Order min/max statistics accelerate selective reads.
        </p>
      </div>
    </div>
  );
}
