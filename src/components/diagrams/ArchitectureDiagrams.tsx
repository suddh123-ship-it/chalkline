import { useState } from 'react';
import { ArrowRight, CheckCircle2, Cloud, Cpu, Database, Lock, Server, ShieldCheck } from 'lucide-react';

export function SparkArchitectureDiagram() {
  const [step, setStep] = useState<number>(0);

  const steps = [
    {
      label: '1. Write Lazy Code',
      title: 'Driver builds a DAG recipe (no cluster work yet)',
      detail:
        'Your notebook sends filter() and select() calls to the SparkSession inside the Driver Node. Because Spark is lazy, it simply appends them to a logical Directed Acyclic Graph (DAG).',
    },
    {
      label: '2. Request Resources',
      title: 'Cluster Manager allocates Worker Executors',
      detail:
        'When you trigger an action like count(), the Driver asks the Cluster Manager for worker compute. Each Worker spins up an Executor JVM with CPU slots and RAM cache.',
    },
    {
      label: '3. Plan Stages',
      title: 'DAG splits into Jobs, Stages & Tasks',
      detail:
        'Narrow steps stay grouped in one Stage. Wide operations (like groupBy or join) trigger a shuffle boundary and create the next Stage. Each data partition maps to one Task.',
    },
    {
      label: '4. Execute in Parallel',
      title: 'Executors crunch partitions & return result',
      detail:
        'Tasks run simultaneously inside Executor slots across all Worker Nodes. Only the tiny final summary travels back to the Driver—never the raw terabytes.',
    },
  ];

  const isDriverActive = step === 0 || step === 2 || step === 3;
  const isManagerActive = step === 1;
  const isWorkersActive = step === 1 || step === 2 || step === 3;

  return (
    <div className="space-y-4">
      <div className="diagram-grid rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
          {/* Driver Node */}
          <div
            className={`lg:col-span-4 rounded-lg border p-4 transition-colors duration-200 ${
              isDriverActive
                ? 'border-[#0369a1] bg-[#0369a1]/[0.04]'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Cpu className="h-3.5 w-3.5 text-[#0369a1]" />
                Driver Node
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-500">
                {isDriverActive ? 'Active' : 'Idle'}
              </span>
            </div>
            <div className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="rounded border border-slate-200 bg-white px-2.5 py-2">
                <div className="font-mono text-[11px] font-medium text-slate-800">SparkSession</div>
                <div className="mt-0.5 text-[11px] text-slate-500">Entry point for PySpark & SQL</div>
              </div>
              <div
                className={`rounded border px-2.5 py-2 transition-colors ${
                  step === 0 || step === 2
                    ? 'border-[#0369a1]/40 bg-white'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="font-mono text-[11px] font-medium text-slate-800">
                  {step >= 2 ? 'DAG Scheduler -> Stages' : 'Logical Plan (DAG)'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {step === 0
                    ? 'Waiting for an action...'
                    : step === 1
                    ? 'Negotiating worker slots'
                    : step === 2
                    ? 'Job 0: Stage 1 -> Shuffle -> Stage 2'
                    : 'Collecting final count: 14,820'}
                </div>
              </div>
            </div>
          </div>

          {/* Middle Coordinator Arrow / Cluster Manager */}
          <div className="lg:col-span-3 flex flex-col items-center gap-2.5">
            <div
              className={`w-full rounded-lg border p-3 text-center transition-colors duration-200 ${
                isManagerActive
                  ? 'border-[#b45309] bg-[#b45309]/[0.05]'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-900">
                <Server className="h-3.5 w-3.5 text-[#b45309]" />
                Cluster Manager
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                {step === 1 ? 'Allocating 3 executors...' : 'YARN / K8s / Databricks'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
              <span>{step === 3 ? 'Results back' : 'Tasks dispatched'}</span>
              <ArrowRight
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  step === 3 ? 'rotate-180 text-[#0369a1]' : 'text-slate-400'
                }`}
              />
            </div>
          </div>

          {/* Worker Nodes */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { id: 'Worker 1', tasks: ['Task 1 · P0', 'Task 2 · P1'], mem: '16 GB RAM' },
              { id: 'Worker 2', tasks: ['Task 3 · P2', 'Task 4 · P3'], mem: '16 GB RAM' },
              { id: 'Worker 3', tasks: ['Task 5 · P4', 'Task 6 · P5'], mem: '16 GB RAM' },
            ].map((worker) => (
              <div
                key={worker.id}
                className={`rounded-lg border px-3 py-2.5 transition-colors duration-200 ${
                  isWorkersActive
                    ? 'border-[#0369a1]/60 bg-[#0369a1]/[0.03]'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{worker.id} · Executor</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    {worker.mem}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {worker.tasks.map((t) => (
                    <div
                      key={t}
                      className={`rounded border px-2 py-1 font-mono text-[10px] tabular-nums transition-colors ${
                        step === 3
                          ? 'border-[#0369a1] bg-[#0369a1] text-white'
                          : step === 2
                          ? 'border-[#b45309]/40 bg-[#b45309]/10 text-[#92400e]'
                          : 'border-slate-200 bg-white text-slate-500'
                      }`}
                    >
                      {step === 3 ? `${t} Done` : t}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive step switcher */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="tablist" aria-label="Spark execution phases">
        {steps.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            role="tab"
            aria-selected={step === idx}
            onClick={() => setStep(idx)}
            className={`rounded-md border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1] ${
              step === idx
                ? 'border-[#0369a1] bg-[#0369a1] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
        <span className="font-semibold text-slate-900">{steps[step].title}: </span>
        {steps[step].detail}
      </div>
    </div>
  );
}

type CloudKey = 'azure' | 'aws' | 'gcp';

const CLOUD_MAP: Record<
  CloudKey,
  { name: string; compute: string; storage: string; identity: string; secret: string; note: string }
> = {
  azure: {
    name: 'Microsoft Azure',
    compute: 'Azure Virtual Machines',
    storage: 'ADLS Gen2 (abfss://)',
    identity: 'Microsoft Entra ID Service Principal',
    secret: 'Azure Key Vault',
    note: 'Used in this masterclass—tight native integration with Azure Portal, Resource Groups, and Synapse/Power BI.',
  },
  aws: {
    name: 'Amazon Web Services',
    compute: 'Amazon EC2 Instances',
    storage: 'Amazon S3 (s3a://)',
    identity: 'AWS IAM Role / Instance Profile',
    secret: 'AWS Secrets Manager',
    note: 'Identical Control Plane notebooks and APIs; only the Data Plane compute, bucket URI, and IAM trust differ.',
  },
  gcp: {
    name: 'Google Cloud Platform',
    compute: 'Google Compute Engine / GKE',
    storage: 'Cloud Storage (gs://)',
    identity: 'GCP Service Account',
    secret: 'Secret Manager',
    note: 'Same unified Lakehouse experience running directly inside your GCP project VPC boundary.',
  },
};

export function ControlDataPlaneDiagram() {
  const [cloud, setCloud] = useState<CloudKey>('azure');
  const active = CLOUD_MAP[cloud];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600">Select cloud deployment:</span>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Cloud provider">
          {(['azure', 'aws', 'gcp'] as CloudKey[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={cloud === key}
              onClick={() => setCloud(key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1] ${
                cloud === key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="diagram-grid rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Control Plane */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">Control Plane</span>
              <span className="font-mono text-[11px] text-slate-500">Databricks Account</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Stays identical across every cloud provider.</p>
            <div className="mt-3 space-y-2">
              {['Web Workspace UI & Notebooks', 'Workflows & Job Scheduler', 'Cluster Configuration Manager', 'Unity Catalog Metadata'].map(
                (item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                  >
                    <Cloud className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{item}</span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Data Plane */}
          <div className="rounded-lg border border-[#0369a1]/60 bg-[#0369a1]/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">Data Plane</span>
              <span className="font-mono text-[11px] text-[#0369a1]">Your {active.name} Account</span>
            </div>
            <p className="mt-1 text-xs text-slate-600">Your raw data and compute never leave your boundary.</p>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                  <Server className="h-3.5 w-3.5 text-[#0369a1]" />
                  Compute Clusters
                </span>
                <span className="font-mono text-[11px] text-slate-600">{active.compute}</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                  <Database className="h-3.5 w-3.5 text-[#0369a1]" />
                  Object Storage
                </span>
                <span className="font-mono text-[11px] text-slate-600">{active.storage}</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0369a1]" />
                  Identity Auth
                </span>
                <span className="font-mono text-[11px] text-slate-600 text-right">{active.identity}</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                  <Lock className="h-3.5 w-3.5 text-[#0369a1]" />
                  Secret Vault
                </span>
                <span className="font-mono text-[11px] text-slate-600">{active.secret}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
        {active.note}
      </p>
    </div>
  );
}

export function ServicePrincipalFlowDiagram() {
  const [activeHop, setActiveHop] = useState(0);

  const hops = [
    {
      node: 'Databricks Notebook',
      role: 'Requests secret safely',
      detail:
        'Your PySpark cell calls dbutils.secrets.get("kv-prod-scope", "sp-client-secret"). No raw password is ever typed into notebook code.',
    },
    {
      node: 'Azure Key Vault',
      role: 'Supplies client secret',
      detail:
        'Key Vault returns the secret encrypted in memory directly to Spark configuration. If printed, Databricks renders [REDACTED].',
    },
    {
      node: 'Microsoft Entra ID',
      role: 'Issues short-lived OAuth token',
      detail:
        'Spark trades the Service Principal’s Client ID + Tenant ID + Secret for a temporary OAuth2 bearer token.',
    },
    {
      node: 'ADLS Gen2 Container',
      role: 'Validates RBAC & streams data',
      detail:
        'Azure checks that the Service Principal holds "Storage Blob Data Contributor" on that exact container before serving abfss:// files.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="diagram-grid rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {hops.map((hop, idx) => {
            const active = idx === activeHop;
            const visited = idx < activeHop;
            return (
              <button
                key={hop.node}
                type="button"
                onClick={() => setActiveHop(idx)}
                className={`relative rounded-lg border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1] ${
                  active
                    ? 'border-[#0369a1] bg-[#0369a1]/[0.06]'
                    : visited
                    ? 'border-slate-300 bg-slate-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    Step {idx + 1}
                  </span>
                  {visited && <CheckCircle2 className="h-3.5 w-3.5 text-[#0369a1]" />}
                </div>
                <div className="mt-2 text-xs font-semibold text-slate-900">{hop.node}</div>
                <div className="mt-0.5 text-[11px] text-slate-600">{hop.role}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm leading-relaxed text-slate-700">
          <span className="font-semibold text-slate-900">
            {hops[activeHop].node}:{' '}
          </span>
          {hops[activeHop].detail}
        </div>
        <button
          type="button"
          onClick={() => setActiveHop((prev) => (prev + 1) % hops.length)}
          className="shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
        >
          {activeHop === hops.length - 1 ? 'Restart flow' : 'Next hop'}
        </button>
      </div>
    </div>
  );
}
