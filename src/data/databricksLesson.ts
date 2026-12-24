import type { TutorLesson } from '../types/tutor';

export const DATABRICKS_LESSON: TutorLesson = {
  id: 'databricks-7pee6_Sq3VY',
  youtubeId: '7pee6_Sq3VY',
  youtubeUrl: 'https://youtu.be/7pee6_Sq3VY?si=-djoqhZtjUvju1OW',
  title: 'Databricks Tutorial (From Zero to Hero) — Azure Databricks Masterclass',
  creator: 'Ansh Lamba',
  durationLabel: '4h+ Masterclass',
  audienceLevel: 'Beginner to Production Data Engineer',
  overview:
    'A complete, conversational tutor script walking through every concept, architecture diagram, comparison chart, cloud setup step, PySpark workflow, Auto Loader pattern, and Delta Lake mechanism taught in Ansh Lamba’s Azure Databricks Masterclass. Follow along chapter by chapter, click through the interactive diagrams right inside the script, and jump the video player to any timestamp.',
  chapters: [
    {
      id: 'ch-01-intro',
      number: 1,
      title: 'Why Big Data Needs a New Way of Thinking',
      timestamp: '0:00',
      startSeconds: 0,
      sectionGroup: 'Foundations',
      summary: 'Setting the stage: why laptops and single SQL servers hit a wall, and where Databricks fits in.',
      blocks: [
        {
          kind: 'say',
          text: 'Hey, welcome! Before we touch a single button in Azure or write a line of PySpark, let us zoom out for a minute and figure out why Databricks even exists. Imagine you are working with a normal CSV file on your laptop—say, a few hundred megabytes of sales orders. Excel or Pandas opens it in a blink, life is good.',
        },
        {
          kind: 'say',
          text: 'Now jump forward a year. Your company is logging clicks, orders, IoT sensors, and payments across millions of users. Suddenly that file is 500 gigabytes—or 5 terabytes. If you try to load that onto one machine, your RAM taps out, your CPU overheats, and your script crashes halfway through the night.',
        },
        {
          kind: 'analogy',
          label: 'The Moving Crew Analogy',
          text: 'Buying a bigger and bigger single computer is like trying to hire one ridiculously strong mover to lift an entire house. Eventually you hit physical and budget limits. The smarter move is horizontal scaling: bring in twenty regular movers, hand each one a couple of boxes, and have one coordinator make sure nothing gets dropped.',
        },
        {
          kind: 'say',
          text: 'That coordinator-plus-movers pattern is distributed computing. Apache Spark is the engine that powers it, and Databricks is the unified platform built by the creators of Spark so data engineers, analysts, and ML teams do not spend half their week babysitting servers.',
        },
        {
          kind: 'takeaway',
          text: 'Note on timing: Chapters 1 through 13 below follow the exact published timestamps from the video (0:00 to 1:39:30). The remaining chapters walk through the core second-half topics covered in the rest of the 4-hour masterclass—PySpark transformations, Auto Loader, Delta Lake, and query optimization—with interactive diagrams for each.',
        },
      ],
      keyTerms: ['Horizontal Scaling', 'Distributed Computing', 'Apache Spark', 'Databricks'],
    },
    {
      id: 'ch-02-spark-cluster',
      number: 2,
      title: 'What Is a Spark Cluster?',
      timestamp: '7:01',
      startSeconds: 421,
      sectionGroup: 'Foundations',
      summary: 'Understanding how multiple virtual machines pool RAM and CPU cores to act like one giant computer.',
      blocks: [
        {
          kind: 'say',
          text: 'Here is where the video draws its first big mental picture: the Spark cluster. Whenever you hear the word "cluster," do not let it sound intimidating. A cluster is literally just a group of computers—usually cloud virtual machines—connected over a fast network so they can split one huge job into small pieces and finish it together.',
        },
        {
          kind: 'visual',
          label: 'Cluster Pool Picture',
          text: 'Suppose you have one Driver machine with 16 GB of RAM and 4 CPU cores, plus three Worker machines with 16 GB of RAM and 4 CPU cores each. Individually each box feels modest, but together your worker pool gives you 48 GB of memory and 12 parallel execution slots working on your data at the exact same moment.',
        },
        {
          kind: 'say',
          text: 'And notice why the distinction between Driver and Workers matters so much. You do not shove all your raw data onto the Driver! The Driver is like the project manager sitting at the whiteboard with the blueprint. The Workers are the builders actually holding the bricks in memory.',
        },
        {
          kind: 'takeaway',
          text: 'A Spark cluster is one Driver node coordinating a team of Worker nodes. Adding workers scales your memory and CPU linearly—that is horizontal scaling in action.',
        },
      ],
      keyTerms: ['Cluster', 'Driver Node', 'Worker Node', 'RAM', 'CPU Cores'],
    },
    {
      id: 'ch-03-spark-architecture',
      number: 3,
      title: 'Spark Architecture: From Your Code to Parallel Tasks',
      timestamp: '11:26',
      startSeconds: 686,
      sectionGroup: 'Foundations',
      summary: 'Tracing the full execution lifecycle: Driver, SparkSession, Cluster Manager, Executors, Jobs, Stages, and Tasks.',
      diagram: 'spark-architecture',
      diagramTitle: 'Apache Spark Cluster Execution Lifecycle',
      diagramCaption: 'Click each step below the diagram to trace how a single DataFrame action turns into parallel tasks on worker nodes.',
      blocks: [
        {
          kind: 'say',
          text: 'This is arguably the most important diagram in the entire masterclass—and it shows up in almost every data engineering interview. Let us walk through it slowly, box by box, using the interactive diagram right below.',
        },
        {
          kind: 'visual',
          label: 'Four Core Actors',
          text: 'At the top sits your Driver Program running the SparkSession—your entry point into Spark. Right next to it sits the Cluster Manager (like YARN, Kubernetes, or Databricks’ built-in manager), whose sole job is handing out machines. Below them are the Worker Nodes, and inside each worker lives an Executor—a JVM process with CPU cores (also called slots) and memory cache.',
        },
        {
          kind: 'say',
          text: 'Now watch what happens when you write transformations like filter(), select(), or withColumn(). Spark actually does... nothing yet! That is called lazy evaluation. Instead of instantly crunching data, the Driver quietly records your instructions in a Directed Acyclic Graph—a DAG—which is just a smart recipe showing the order of steps.',
        },
        {
          kind: 'say',
          text: 'The moment you call an action—like count(), show(), or write()—Spark wakes up. Its Catalyst Optimizer rearranges your recipe to skip unnecessary work, breaks the DAG into Jobs, splits each Job into Stages wherever data has to move across the network (a shuffle), and cuts each Stage into tiny Tasks—one task per data partition.',
        },
        {
          kind: 'analogy',
          label: 'The Kitchen Line',
          text: 'Think of a restaurant kitchen. The Driver is the head chef holding the ticket rail. Transformations are prep notes scribbled down. An action is yelling "Order up!" The Cluster Manager assigns line cooks (Executors), and each cook chops their own bowl of onions (a partition) in parallel.',
        },
        {
          kind: 'code',
          codeLanguage: 'python',
          text: '# Transformations: lazy (no cluster work yet, just building the DAG)\nfiltered = df.filter(df.region == "US").select("order_id", "amount")\n\n# Action: triggers Job -> Stages -> Tasks across worker executors\ntotal_orders = filtered.count()',
        },
        {
          kind: 'takeaway',
          text: 'Transformations are lazy recipes; actions kick off execution. Shuffles (like groupBy or join) draw the boundaries between Stages, and each partition becomes one Task inside an Executor slot.',
        },
      ],
      keyTerms: ['SparkSession', 'Cluster Manager', 'Executor', 'Lazy Evaluation', 'DAG', 'Job / Stage / Task', 'Shuffle'],
    },
    {
      id: 'ch-04-what-is-databricks',
      number: 4,
      title: 'What Is Databricks (and Why Not Plain Spark)?',
      timestamp: '19:38',
      startSeconds: 1178,
      sectionGroup: 'Platform Architecture',
      summary: 'Comparing raw open-source Apache Spark with the managed Lakehouse workspace Databricks wraps around it.',
      diagram: 'lakehouse-comparison',
      diagramTitle: 'Data Warehouse vs. Data Lake vs. Lakehouse',
      diagramCaption: 'Toggle between architectures to compare how Databricks bridges cheap cloud storage with reliable SQL analytics.',
      blocks: [
        {
          kind: 'say',
          text: 'A fair question every beginner asks right here is: "If Apache Spark is free and open source, why do companies pay for Databricks?" Good question! Installing raw Spark yourself is like buying a bare car engine on a pallet. Sure, it can produce horsepower—but you still have to build the chassis, wiring, dashboard, security locks, and brakes.',
        },
        {
          kind: 'say',
          text: 'Databricks wraps Apache Spark in a managed platform—and goes even further by turning your raw cloud storage into a Data Lakehouse. Look at the comparison chart below. Historically, companies had to maintain two expensive worlds: a Data Lake for cheap, messy raw files (great for ML, awful for strict SQL updates) and a Data Warehouse for clean, fast BI dashboards (great for SQL, expensive and rigid for images or streaming logs).',
        },
        {
          kind: 'visual',
          label: 'Reading the Comparison Chart',
          text: 'Notice how the Data Lake scores high on storage cost efficiency and unstructured flexibility, while the Data Warehouse dominates ACID reliability and BI query performance. The Lakehouse—powered by Delta Lake—keeps the cheap open object storage underneath while adding the transaction layer, governance, and fast Photon query engine on top.',
        },
        {
          kind: 'takeaway',
          text: 'Databricks gives you managed Spark clusters, collaborative notebooks, automated job scheduling, Unity Catalog governance, Delta Lake reliability, and a fast SQL engine—all without manually configuring cluster infrastructure.',
        },
      ],
      keyTerms: ['Data Lake', 'Data Warehouse', 'Data Lakehouse', 'Managed Spark', 'Photon Engine'],
    },
    {
      id: 'ch-05-multicloud',
      number: 5,
      title: 'Databricks on Azure, AWS, and GCP: Control Plane vs. Data Plane',
      timestamp: '20:42',
      startSeconds: 1242,
      sectionGroup: 'Platform Architecture',
      summary: 'How Databricks separates its web interface and orchestration from your company’s private cloud compute and storage.',
      diagram: 'control-data-plane',
      diagramTitle: 'Databricks Multi-Cloud Architecture: Control vs. Data Plane',
      diagramCaption: 'Switch between Azure, AWS, and GCP to see which components Databricks manages and which stay safely inside your own cloud account.',
      blocks: [
        {
          kind: 'say',
          text: 'Now flip your attention to the two-box architecture diagram Ansh draws for Azure, AWS, and GCP. If you only remember one architectural boundary from this whole video, make it the line between the Control Plane and the Data Plane.',
        },
        {
          kind: 'visual',
          label: 'Crossing the Plane Boundary',
          text: 'On the left sits the Control Plane, which lives inside Databricks’ own cloud account. That holds the web UI you click around in, your notebook source code, job scheduler, and cluster configuration metadata. On the right sits the Data Plane, which lives inside YOUR Azure subscription (or AWS account or GCP project). Your actual Spark worker VMs and your company’s sensitive data stay right inside your own cloud boundary!',
        },
        {
          kind: 'say',
          text: 'Click the Azure, AWS, and GCP tabs in the diagram below and watch what changes—and what stays identical. The Databricks experience on the left barely moves an inch. On the right, only the underlying cloud services swap names: Azure uses VMs and ADLS Gen2; AWS uses EC2 and S3; GCP uses GKE/Compute Engine and Cloud Storage.',
        },
        {
          kind: 'say',
          text: 'Why do security teams love this split? Because your actual customer tables, credit records, and raw files never have to leave your private cloud network.',
        },
        {
          kind: 'takeaway',
          text: 'Control Plane = Databricks-managed brains (UI, notebooks, scheduler). Data Plane = Customer-owned muscle and data (compute VMs + object storage).',
        },
      ],
      keyTerms: ['Control Plane', 'Data Plane', 'Azure Databricks', 'ADLS Gen2', 'AWS S3', 'GCP Cloud Storage'],
    },
    {
      id: 'ch-06-azure-setup',
      number: 6,
      title: 'Setting Up a Free Azure Account & Navigating the Portal',
      timestamp: '24:52',
      startSeconds: 1492,
      sectionGroup: 'Cloud Setup',
      summary: 'Getting started with Azure credits, resource groups, and clean portal organization before provisioning storage.',
      blocks: [
        {
          kind: 'say',
          text: 'At this point in the tutorial (24:52 to 27:08), we switch from whiteboard slides to hands-on cloud setup. First, you create a free Azure account—Microsoft gives you trial credits plus always-free tiers, which is plenty for practicing everything in this masterclass as long as you remember to stop or terminate clusters when you finish.',
        },
        {
          kind: 'visual',
          label: 'The Resource Group Mental Model',
          text: 'Think of an Azure Subscription as your billing wallet, and a Resource Group as a labeled project folder inside that wallet. When we put our Data Lake, Databricks Workspace, and Key Vault into the same Resource Group, cleanup later takes one single click instead of hunting down forgotten services across ten regions.',
        },
        {
          kind: 'takeaway',
          text: 'Always group related lab resources inside one Resource Group and pick the same Azure region (like East US) so your compute never pays cross-region latency or egress fees to read your storage.',
        },
      ],
      keyTerms: ['Azure Subscription', 'Resource Group', 'Azure Region', 'Cost Control'],
    },
    {
      id: 'ch-07-adls-gen2',
      number: 7,
      title: 'Azure Data Lake Storage (ADLS Gen2)',
      timestamp: '32:22',
      startSeconds: 1942,
      sectionGroup: 'Cloud Setup',
      summary: 'Why Hierarchical Namespace turns ordinary Blob Storage into a true big data file system.',
      blocks: [
        {
          kind: 'say',
          text: 'Before we launch Databricks, we need a place for our raw files—CSVs, JSON logs, Parquet datasets—to live. In Azure, that home is Azure Data Lake Storage Gen2, or ADLS Gen2 for short.',
        },
        {
          kind: 'say',
          text: 'Here is the one checkbox during storage account creation that beginners accidentally skip: Hierarchical Namespace. Without it, you just have flat object storage (Azure Blob Storage), where folders are merely pretend prefixes in a file name. Flip Hierarchical Namespace ON, and suddenly Azure treats directories as real folders—meaning renaming or moving a massive directory of 50,000 Parquet files happens atomically and instantly instead of copying every single file one by one!',
        },
        {
          kind: 'visual',
          label: 'Medallion Container Layout',
          text: 'Inside the storage account, create containers—think of them as top-level drives. Data engineers commonly organize these using the Medallion pattern: a raw or bronze container for untouched source drops, a silver container for cleaned and validated tables, and a gold container for business-ready aggregates.',
        },
        {
          kind: 'takeaway',
          text: 'ADLS Gen2 = Azure Blob Storage + Hierarchical Namespace. Turning on Hierarchical Namespace unlocks real directory semantics, POSIX-style ACL permissions, and fast atomic renames required by Spark and Delta Lake.',
        },
      ],
      keyTerms: ['ADLS Gen2', 'Hierarchical Namespace', 'Containers', 'Medallion Architecture', 'POSIX ACLs'],
    },
    {
      id: 'ch-08-workspace',
      number: 8,
      title: 'Creating & Touring the Azure Databricks Workspace',
      timestamp: '40:36',
      startSeconds: 2436,
      sectionGroup: 'Workspace & Compute',
      summary: 'Deploying the workspace, choosing pricing tiers, and walking through every major sidebar panel.',
      blocks: [
        {
          kind: 'say',
          text: 'Now we create the Azure Databricks resource right inside that same Resource Group (40:36) and click "Launch Workspace" (44:30). Behind the scenes, Azure silently spins up a companion Managed Resource Group holding the virtual network, security group, and workspace storage that power your Data Plane.',
        },
        {
          kind: 'visual',
          label: 'The Four Everyday Sidebar Zones',
          text: 'When the workspace opens, ignore the clutter and focus on four doors: Workspace (where your notebooks and folders live), Compute (where you create, start, and monitor Spark clusters), Data / Catalog (where your schemas and Delta tables are browsed), and Workflows (where you schedule notebooks to run automatically every morning at 6 AM).',
        },
        {
          kind: 'takeaway',
          text: 'You will spend 90% of your day bouncing between Workspace (writing code), Compute (checking cluster health), Catalog (inspecting schemas), and Workflows (scheduling production jobs).',
        },
      ],
      keyTerms: ['Managed Resource Group', 'Standard vs. Premium Tier', 'Workspace', 'Catalog', 'Workflows'],
    },
    {
      id: 'ch-09-clusters',
      number: 9,
      title: 'Configuring Databricks Spark Clusters',
      timestamp: '50:37',
      startSeconds: 3037,
      sectionGroup: 'Workspace & Compute',
      summary: 'All-Purpose vs. Job clusters, single-node testing, Photon acceleration, and auto-termination guardrails.',
      blocks: [
        {
          kind: 'say',
          text: 'At 50:37 we spin up our very first Databricks Spark cluster—and there are three settings here that separate a careful engineer from someone who burns through their monthly cloud bill in one weekend.',
        },
        {
          kind: 'visual',
          label: 'Key Cluster Decisions',
          text: 'First, pick between All-Purpose Compute (interactive, stays alive while you explore notebooks—great for development, pricier per DBU) and Job Compute (spun up just for a scheduled workflow and killed the second it finishes—much cheaper for production). Second, turn ON Auto-Termination—set it to 15 or 30 minutes of inactivity so an idle cluster never charges you overnight. Third, match your Databricks Runtime version (prefer an LTS release) and toggle Photon only when heavy SQL or Delta scans justify it.',
        },
        {
          kind: 'takeaway',
          text: 'Use Single-Node clusters for tiny learning datasets, All-Purpose clusters with Auto-Termination for team development, and ephemeral Job clusters for scheduled production pipelines.',
        },
      ],
      keyTerms: ['All-Purpose Compute', 'Job Compute', 'Auto-Termination', 'DBU', 'Databricks Runtime (LTS)'],
    },
    {
      id: 'ch-10-magic-commands',
      number: 10,
      title: 'Magic Commands Inside Databricks Notebooks',
      timestamp: '58:23',
      startSeconds: 3503,
      sectionGroup: 'Workspace & Compute',
      summary: 'Switching languages, querying SQL, exploring files, and adding documentation inside a single notebook.',
      diagram: 'magic-commands',
      diagramTitle: 'Interactive Magic Command Switchboard',
      diagramCaption: 'Click any magic command tab below to inspect what it does and see a realistic notebook cell example.',
      blocks: [
        {
          kind: 'say',
          text: 'One of the friendliest features in Databricks notebooks is that you are never locked into a single programming language. Even if the notebook defaults to Python, typing a percent sign—a magic command—on the very first line tells Databricks, "Hey, hand this one cell off to a different interpreter!"',
        },
        {
          kind: 'visual',
          label: 'Try the Switchboard Below',
          text: 'Click through %python, %sql, %scala, %fs, %sh, and %md below to see the exact syntax you will use every single day. My personal favorite workflow is cleaning raw data with %python (PySpark), registering a temporary view, and immediately exploring edge cases with %sql in the very next cell.',
        },
        {
          kind: 'takeaway',
          text: 'Magic commands must sit on line 1 of a cell. Notice the subtle difference between %fs (interacts with cloud/DBFS distributed storage) and %sh (runs Linux shell commands only on the Driver node).',
        },
      ],
      keyTerms: ['%python', '%sql', '%scala', '%fs', '%sh', '%md', '%run'],
    },
    {
      id: 'ch-11-dbfs',
      number: 11,
      title: 'Databricks File System (DBFS)',
      timestamp: '1:08:49',
      startSeconds: 4129,
      sectionGroup: 'Storage & Security',
      summary: 'How DBFS acts as a distributed abstraction layer over cloud object storage.',
      blocks: [
        {
          kind: 'say',
          text: 'Now at 1:08:49, Ansh introduces DBFS—the Databricks File System. Think of DBFS as a convenient virtual shortcut layer sitting directly on top of your cloud object storage account.',
        },
        {
          kind: 'say',
          text: 'Without a uniform layer, Python libraries like Pandas expect local POSIX paths (starting with /dbfs/), while Spark expects cloud URIs (like dbfs:/ or abfss://). DBFS bridges those worlds and lets your files survive even when you shut down and delete a cluster.',
        },
        {
          kind: 'visual',
          label: 'One Important Caveat',
          text: 'While FileStore inside DBFS is handy for quick demos and uploading a small sample CSV, production teams never store core enterprise datasets directly in the default DBFS root—and never mount shared credentials there permanently. Instead, you connect directly to dedicated ADLS Gen2 containers with proper identity permissions, which brings us right to the next chapter!',
        },
        {
          kind: 'takeaway',
          text: 'Use dbfs:/ for quick workspace scratch paths and Spark APIs; use /dbfs/ only when a single-node Python tool needs a local path. Store real production tables in governed ADLS Gen2 paths.',
        },
      ],
      keyTerms: ['DBFS', 'dbfs:/ vs /dbfs/', 'FileStore', 'Persistent Storage'],
    },
    {
      id: 'ch-12-adls-service-principal',
      number: 12,
      title: 'Connecting ADLS Gen2 Safely with a Service Principal',
      timestamp: '1:13:42',
      startSeconds: 4422,
      sectionGroup: 'Storage & Security',
      summary: 'Moving beyond fragile storage access keys to enterprise OAuth2 authentication via Azure Entra ID Service Principals.',
      diagram: 'adls-service-principal',
      diagramTitle: 'Secure ADLS Gen2 Authentication Flow',
      diagramCaption: 'Step through the OAuth2 handshake connecting a Databricks notebook to ADLS Gen2 without exposing raw keys.',
      blocks: [
        {
          kind: 'say',
          text: 'Between 1:13:42 and 1:19:39, the tutorial shows two ways to let Databricks read files from Azure Data Lake Storage Gen2. First comes the quick-and-dirty storage account key—great for verifying connectivity for five minutes, terrible for production because anyone with that master key owns the entire storage account.',
        },
        {
          kind: 'say',
          text: 'That is why at 1:19:39 we upgrade to a Service Principal. Think of a Service Principal as a dedicated robot employee account created inside Microsoft Entra ID (formerly Azure Active Directory). Instead of handing Databricks your personal login or the master key, you give that robot its own Client ID, Tenant ID, and Client Secret—and grant it ONLY the "Storage Blob Data Contributor" role on the specific container it actually needs.',
        },
        {
          kind: 'code',
          codeLanguage: 'python',
          text: 'storage = "datalakeacct"\ncontainer = "bronze"\n\nspark.conf.set(f"fs.azure.account.auth.type.{storage}.dfs.core.windows.net", "OAuth")\nspark.conf.set(f"fs.azure.account.oauth.provider.type.{storage}.dfs.core.windows.net",\n               "org.apache.hadoop.fs.azurebfs.oauth2.ClientCredsTokenProvider")\nspark.conf.set(f"fs.azure.account.oauth2.client.id.{storage}.dfs.core.windows.net", client_id)\nspark.conf.set(f"fs.azure.account.oauth2.client.secret.{storage}.dfs.core.windows.net", client_secret)\nspark.conf.set(f"fs.azure.account.oauth2.client.endpoint.{storage}.dfs.core.windows.net",\n               f"https://login.microsoftonline.com/{tenant_id}/oauth2/token")\n\ndf = spark.read.format("csv").option("header", "true").load(\n    f"abfss://{container}@{storage}.dfs.core.windows.net/orders.csv"\n)',
        },
        {
          kind: 'takeaway',
          text: 'Use the abfss:// (secure SSL) scheme with OAuth Service Principals rather than account master keys—and never hardcode client_secret directly in your notebook! Lock it in Secrets next.',
        },
      ],
      keyTerms: ['abfss://', 'Service Principal', 'Microsoft Entra ID', 'OAuth2', 'Storage Blob Data Contributor'],
    },
    {
      id: 'ch-13-dbutils',
      number: 13,
      title: 'Databricks Utilities: dbutils, Widgets & Secrets',
      timestamp: '1:30:55',
      startSeconds: 5455,
      sectionGroup: 'Storage & Security',
      summary: 'Automating file checks, building parameterized notebooks with widgets, and hiding passwords with Secret Scopes.',
      blocks: [
        {
          kind: 'say',
          text: 'At 1:30:55 we unlock dbutils—your Swiss Army knife inside every Databricks notebook. Instead of jumping back to the Azure Portal every time you want to check if a file landed, dbutils.fs lets you list, copy, move, and delete files right from Python. You can even call dbutils.fs.help() whenever you forget a parameter name.',
        },
        {
          kind: 'say',
          text: 'Then at 1:35:52 come dbutils.widgets—which make your notebooks genuinely reusable! Imagine writing one pipeline that cleans sales data for a given country or date. Instead of cloning that notebook 12 times for 12 countries, you drop a text or dropdown widget at the top. A human analyst can type "Canada" interactively, OR an automated workflow can pass {"country": "Canada"} dynamically every morning.',
        },
        {
          kind: 'say',
          text: 'Finally, at 1:39:30 we fix the security sin we temporarily left in the last chapter: hardcoded secrets. Using dbutils.secrets.get(scope, key) pulls your Service Principal secret safely from Azure Key Vault (or a Databricks-backed scope). And even if someone mischievously runs print(secret), Databricks automatically scrubs the screen output to [REDACTED] so credentials never leak into notebook history or screenshots!',
        },
        {
          kind: 'code',
          codeLanguage: 'python',
          text: '# 1. Inspect cloud storage folder\nfiles = dbutils.fs.ls("abfss://bronze@datalakeacct.dfs.core.windows.net/")\n\n# 2. Create a runtime parameter widget\ndbutils.widgets.dropdown("env", "dev", ["dev", "staging", "prod"])\ncurrent_env = dbutils.widgets.get("env")\n\n# 3. Fetch credentials safely (prints as [REDACTED] in output)\nclient_secret = dbutils.secrets.get(scope="kv-prod-scope", key="sp-client-secret")',
        },
        {
          kind: 'takeaway',
          text: 'dbutils.fs manages files, dbutils.widgets parameterizes pipelines, and dbutils.secrets keeps passwords out of Git, notebooks, and logs forever.',
        },
      ],
      keyTerms: ['dbutils.fs', 'dbutils.widgets', 'dbutils.secrets', 'Azure Key Vault', 'Secret Scope', '[REDACTED]'],
    },
    {
      id: 'ch-14-autoloader',
      number: 14,
      title: 'PySpark Transformations & Auto Loader (cloudFiles)',
      timestamp: 'Masterclass Pt. 2',
      startSeconds: 6120,
      sectionGroup: 'Ingestion & Streaming',
      summary: 'Why naive folder scanning slows down at scale, and how Auto Loader ingests only brand-new arriving files incrementally.',
      diagram: 'autoloader-flow',
      diagramTitle: 'Auto Loader Incremental Ingestion vs. Directory Listing',
      diagramCaption: 'Simulate dropping a new batch of files and compare how standard batch listing behaves next to Auto Loader.',
      blocks: [
        {
          kind: 'say',
          text: 'Now picture this classic real-world scenario from the second half of the masterclass: every hour, new JSON and CSV files land in your ADLS bronze container. At first there are 50 files—no problem. Six months later there are 2 million files sitting in nested date folders!',
        },
        {
          kind: 'say',
          text: 'If you run a naive spark.read.csv() job every hour, Spark has to list all 2 million files just to figure out what exists, and you end up reprocessing old data or building brittle filename tracking tables by hand. That is where Databricks Auto Loader shines.',
        },
        {
          kind: 'visual',
          label: 'How cloudFiles Works Under the Hood',
          text: 'Switch the simulator below between Naive Batch Read and Auto Loader (cloudFiles). With Auto Loader, you simply set .format("cloudFiles"). It tracks every single file it has already processed inside a durable checkpoint folder (using RocksDB state). When file #2,000,001 arrives, Auto Loader grabs just that one new file—even automatically detecting newly added JSON columns with schemaLocation and rescueDataColumn so weird upstream payloads never crash your overnight pipeline!',
        },
        {
          kind: 'code',
          codeLanguage: 'python',
          text: 'stream_df = (\n    spark.readStream\n    .format("cloudFiles")\n    .option("cloudFiles.format", "json")\n    .option("cloudFiles.schemaLocation", "abfss://silver@acct.dfs.core.windows.net/_schemas/orders")\n    .load("abfss://bronze@acct.dfs.core.windows.net/orders/")\n)\n\n(\n    stream_df.writeStream\n    .option("checkpointLocation", "abfss://silver@acct.dfs.core.windows.net/_checkpoints/orders")\n    .trigger(availableNow=True)\n    .toTable("silver.orders")\n)',
        },
        {
          kind: 'takeaway',
          text: 'Auto Loader gives you exactly-once incremental ingestion for millions of cloud files with automatic schema inference, schema evolution, and a rescued-data safety net—and trigger(availableNow=True) lets you run it cheaply as a batch schedule.',
        },
      ],
      keyTerms: ['cloudFiles', 'Auto Loader', 'Checkpoint', 'schemaLocation', 'trigger(availableNow=True)', 'Schema Evolution'],
    },
    {
      id: 'ch-15-delta-lake',
      number: 15,
      title: 'Delta Lake: The Transaction Log & Time Travel',
      timestamp: 'Masterclass Pt. 2',
      startSeconds: 7600,
      sectionGroup: 'Delta Lake',
      summary: 'How _delta_log turns immutable Parquet files into an ACID-compliant database with instant rollback and Time Travel.',
      diagram: 'delta-time-travel',
      diagramTitle: 'Delta Lake Transaction Log & Time Travel Scrubber',
      diagramCaption: 'Scrub through table versions v0 to v3 to watch how _delta_log JSON commits track active Parquet files without erasing history.',
      blocks: [
        {
          kind: 'say',
          text: 'Here is the magic ingredient that actually makes a Data Lakehouse work: Delta Lake. Normally, Parquet files sitting in cloud storage are dumb, immutable snapshots. If a job crashes halfway through overwriting a folder, half your rows vanish and your dashboard breaks. You cannot safely run SQL UPDATE, DELETE, or MERGE on plain CSV or Parquet folders.',
        },
        {
          kind: 'say',
          text: 'Delta Lake solves that with one brilliantly simple addition right inside the table folder: a hidden directory called _delta_log. Every time you insert, update, delete, or merge rows, Delta never edits an existing Parquet file in place! Instead, it writes new Parquet files and drops a tiny numbered JSON commit file—000000.json, 000001.json, 000002.json—recording which files were added and which older files are now logically retired.',
        },
        {
          kind: 'visual',
          label: 'Play with the Version Scrubber Below',
          text: 'Drag the timeline from v0 (initial load) through v1 (insert), v2 (oops—an accidental bad update!), and v3 (MERGE fix). Notice how the old Parquet files are still sitting untouched on disk! Because the log keeps exact snapshots, querying VERSION AS OF 1 or running RESTORE TABLE instantly rolls your table back to yesterday’s clean state in milliseconds.',
        },
        {
          kind: 'code',
          codeLanguage: 'sql',
          text: '-- Inspect commit history\nDESCRIBE HISTORY silver.orders;\n\n-- Query the table exactly as it looked at version 1\nSELECT * FROM silver.orders VERSION AS OF 1;\n\n-- Undo an accidental bad delete instantly\nRESTORE TABLE silver.orders TO VERSION AS OF 1;',
        },
        {
          kind: 'takeaway',
          text: 'Delta Lake = Parquet data files + _delta_log JSON commit history. That single design gives you ACID transactions, concurrent readers/writers, schema enforcement, upserts (MERGE), and instant Time Travel.',
        },
      ],
      keyTerms: ['Delta Lake', '_delta_log', 'ACID Transactions', 'Time Travel', 'VERSION AS OF', 'RESTORE TABLE', 'MERGE'],
    },
    {
      id: 'ch-16-optimize-zorder',
      number: 16,
      title: 'Production Performance: Small File Problem, OPTIMIZE, Z-ORDER & VACUUM',
      timestamp: 'Masterclass Pt. 2',
      startSeconds: 8900,
      sectionGroup: 'Delta Lake',
      summary: 'Why streaming writes create thousands of tiny files—and how compaction, data skipping, and Vacuum keep queries blazing fast.',
      diagram: 'optimize-zorder',
      diagramTitle: 'Query Scan Benchmark: Raw vs. OPTIMIZE vs. Z-ORDER',
      diagramCaption: 'Compare how many files and bytes Spark has to open for the exact same WHERE customer_id = 4082 query.',
      blocks: [
        {
          kind: 'say',
          text: 'We finish with the real-world tuning playbook interviewers love to ask about. Imagine your Auto Loader job runs every five minutes all month long, writing small batches of 4 MB Parquet files. Soon your table holds 1,200 tiny files! Every time an analyst runs a simple SELECT query, Spark spends 95% of its time just opening and closing file headers over the network. That is the infamous Small File Problem.',
        },
        {
          kind: 'visual',
          label: 'Watch the Benchmark Chart Drop',
          text: 'Toggle between the three modes below. First, look at Raw Small Files: 1,200 files opened, 18.4 seconds waited. Next, click OPTIMIZE: Delta compacts those tiny fragments into 12 healthy ~400 MB files—latency plunges from 18.4s down to 4.2s, even though total bytes read is still 4.8 GB. Now click OPTIMIZE + Z-ORDER BY (customer_id): Delta physically co-locates matching customer IDs inside the same files and records min/max stats inside _delta_log. Spark skips 10 out of 12 files completely, finishing in under a second!',
        },
        {
          kind: 'say',
          text: 'And one quick housekeeping note on VACUUM: because Time Travel hangs on to retired old Parquet files, your storage bill quietly grows over time. Running VACUUM safely removes unreferenced files older than the retention window (7 days by default). Just remember: once Vacuum deletes those old files, you can no longer Time Travel past that date!',
        },
        {
          kind: 'code',
          codeLanguage: 'sql',
          text: '-- Compact tiny files AND co-locate rows for fast data skipping\nOPTIMIZE silver.orders\nZORDER BY (customer_id, order_date);\n\n-- Safely remove obsolete Parquet files older than 7 days\nVACUUM silver.orders RETAIN 168 HOURS;',
        },
        {
          kind: 'takeaway',
          text: 'OPTIMIZE fixes too many tiny files (bin-packing). Z-ORDER (or Liquid Clustering on newer runtimes) enables file-level data skipping. VACUUM reclaims storage space after your Time Travel retention window.',
        },
      ],
      keyTerms: ['Small File Problem', 'OPTIMIZE', 'Z-ORDER', 'Data Skipping', 'VACUUM', 'Retention Period'],
    },
  ],
  cheatSheet: [
    {
      id: 'cs-1',
      category: 'Spark Architecture',
      title: 'Lazy Evaluation Rule',
      explanation:
        'Transformations (select, filter, withColumn, join) only build a logical DAG plan. Nothing runs on Worker Executors until an action (count, show, collect, write) is triggered.',
    },
    {
      id: 'cs-2',
      category: 'Spark Architecture',
      title: 'Narrow vs. Wide Transformations',
      explanation:
        'Narrow transformations (filter, map) stay within one partition with no network shuffle. Wide transformations (groupBy, join, distinct) force a Shuffle across nodes and create a new Stage boundary.',
    },
    {
      id: 'cs-3',
      category: 'Cloud Architecture',
      title: 'Control Plane vs. Data Plane',
      explanation:
        'Databricks manages the Control Plane (web UI, notebooks, scheduler, metadata). Your own cloud subscription hosts the Data Plane (Spark cluster VMs and ADLS Gen2/S3/GCS storage).',
    },
    {
      id: 'cs-4',
      category: 'Storage & Security',
      title: 'ADLS Gen2 Hierarchical Namespace',
      explanation:
        'Must be enabled when creating the Azure storage account to get true directory semantics, atomic renames, and POSIX-style ACLs required for scalable big data workloads.',
    },
    {
      id: 'cs-5',
      category: 'Storage & Security',
      title: 'Service Principal + Secret Scope Pattern',
      code: 'secret = dbutils.secrets.get(scope="kv-prod-scope", key="sp-secret")',
      explanation:
        'Never hardcode storage account keys in notebooks. Authenticate via a Microsoft Entra ID Service Principal using OAuth2 and read its secret dynamically from Key Vault.',
    },
    {
      id: 'cs-6',
      category: 'Notebooks',
      title: 'Essential Magic Commands',
      code: '%python  %sql  %scala  %fs  %sh  %md  %run',
      explanation:
        'Place on line 1 of a notebook cell to switch interpreters. Remember %fs talks to distributed cloud/DBFS storage while %sh runs only on the Driver node.',
    },
    {
      id: 'cs-7',
      category: 'Ingestion',
      title: 'Auto Loader Streaming Read',
      code: 'spark.readStream.format("cloudFiles").option("cloudFiles.format", "json").load(path)',
      explanation:
        'Incrementally discovers and processes only newly arriving cloud files with RocksDB checkpointing, schema inference, and schema evolution built in.',
    },
    {
      id: 'cs-8',
      category: 'Delta Lake',
      title: 'Time Travel & Instant Rollback',
      code: 'SELECT * FROM tbl VERSION AS OF 1;\nRESTORE TABLE tbl TO VERSION AS OF 1;',
      explanation:
        'Because _delta_log records added and retired immutable Parquet files without overwriting them, you can audit and restore older table snapshots instantly.',
    },
    {
      id: 'cs-9',
      category: 'Delta Lake',
      title: 'Compaction, Skipping & Cleanup',
      code: 'OPTIMIZE tbl ZORDER BY (col);\nVACUUM tbl RETAIN 168 HOURS;',
      explanation:
        'OPTIMIZE solves the small file problem, Z-ORDER enables min/max data skipping on filter columns, and VACUUM frees cloud storage after the retention period.',
    },
    {
      id: 'cs-10',
      category: 'Interview Prep',
      title: 'Managed vs. External Delta Tables',
      explanation:
        'Dropping a Managed table deletes both metadata AND underlying data files. Dropping an External table removes only the metastore registration while leaving ADLS Gen2 files untouched.',
    },
  ],
  quiz: [
    {
      id: 'q1',
      chapterId: 'ch-03-spark-architecture',
      question: 'When you call df.filter(df.amount > 100).select("order_id") in PySpark, what happens on the cluster?',
      options: [
        'Executors immediately read the files and cache the filtered rows.',
        'Nothing runs yet; Spark records the steps in a DAG until an action is called.',
        'The Driver downloads the entire dataset and filters it locally.',
        'Databricks automatically converts the DataFrame into a Delta table.',
      ],
      correctIndex: 1,
      explanation:
        'Spark uses lazy evaluation for transformations. Work only begins on worker Executors once you trigger an action such as count(), show(), or write().',
    },
    {
      id: 'q2',
      chapterId: 'ch-05-multicloud',
      question: 'Where do your actual Spark worker VMs and sensitive company data live in Azure Databricks?',
      options: [
        'Inside Databricks’ Control Plane account.',
        'Inside your own Azure subscription (the Data Plane).',
        'Inside browser local memory.',
        'Inside GitHub repositories linked to the workspace.',
      ],
      correctIndex: 1,
      explanation:
        'Databricks hosts the UI, notebooks, and scheduler in the Control Plane, while your cluster VMs and ADLS Gen2 storage stay inside your own subscription’s Data Plane.',
    },
    {
      id: 'q3',
      chapterId: 'ch-07-adls-gen2',
      question: 'Which setting turns an Azure Storage Account into ADLS Gen2 with true directories and atomic renames?',
      options: [
        'Geo-redundant backup',
        'Hierarchical Namespace',
        'Static website hosting',
        'Soft delete for containers',
      ],
      correctIndex: 1,
      explanation:
        'Enabling Hierarchical Namespace adds real directory semantics and POSIX-style ACLs, turning flat Blob Storage into ADLS Gen2.',
    },
    {
      id: 'q4',
      chapterId: 'ch-09-clusters',
      question: 'Which cluster choice is most cost-effective for a scheduled production pipeline that runs once every morning?',
      options: [
        'An All-Purpose cluster left running 24/7.',
        'A Job cluster that spins up for the run and terminates immediately afterward.',
        'Running the code inside the browser using %md.',
        'A Single-Node cluster with auto-termination disabled.',
      ],
      correctIndex: 1,
      explanation:
        'Job compute is priced lower per DBU than All-Purpose compute and shuts down automatically the instant the workflow completes.',
    },
    {
      id: 'q5',
      chapterId: 'ch-10-magic-commands',
      question: 'Which magic command runs Linux shell commands strictly on the cluster’s Driver node?',
      options: ['%fs', '%sql', '%sh', '%md'],
      correctIndex: 2,
      explanation:
        '%sh executes bash/shell commands on the Driver VM itself, whereas %fs talks to distributed cloud storage and DBFS.',
    },
    {
      id: 'q6',
      chapterId: 'ch-13-dbutils',
      question: 'What appears in notebook cell output if you print a value returned by dbutils.secrets.get()?',
      options: [
        'The plain-text password string.',
        'A base64 encoded version of the key.',
        'The literal placeholder [REDACTED].',
        'A runtime syntax error.',
      ],
      correctIndex: 2,
      explanation:
        'Databricks automatically masks values retrieved through dbutils.secrets.get() as [REDACTED] in notebook output so credentials do not leak into logs or screenshots.',
    },
    {
      id: 'q7',
      chapterId: 'ch-14-autoloader',
      question: 'How does Auto Loader (cloudFiles) avoid reprocessing millions of old files on every run?',
      options: [
        'It deletes every file from the bronze container right after reading it.',
        'It tracks already-ingested files in a persistent checkpoint state directory.',
        'It only reads files modified within the last 60 seconds.',
        'It stores all filenames inside a Python global list variable.',
      ],
      correctIndex: 1,
      explanation:
        'Auto Loader records processed files in its checkpointLocation using a scalable state store so each run only ingests newly arrived files.',
    },
    {
      id: 'q8',
      chapterId: 'ch-15-delta-lake',
      question: 'What makes Delta Lake Time Travel and ROLLBACK possible without mutating old data?',
      options: [
        'Saving full daily copies of every CSV inside DBFS FileStore.',
        'The _delta_log JSON commit log referencing immutable added and retired Parquet files.',
        'Running VACUUM after every insert statement.',
        'Storing every row in the Driver node’s RAM.',
      ],
      correctIndex: 1,
      explanation:
        'Delta Lake keeps old Parquet files intact and appends JSON transaction entries to _delta_log. Older versions remain queryable until VACUUM removes files beyond the retention period.',
    },
  ],
};
