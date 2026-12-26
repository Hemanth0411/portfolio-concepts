/*
 * Shared public content for all nine portfolio concepts.
 * Rules:
 * - No internal product names, internal stage names, client names, or personal contact numbers.
 * - No raw cloud billing amounts; verified ratios and conceptual shapes only.
 * - Every public figure traces to verified code, git history, or documents of record.
 */

window.PORTFOLIO_DATA = {
  person: {
    name: "Hemanth Reddy Annem",
    initials: "H.R.A.",
    role: "Backend & AI Engineer",
    location: "Hyderabad, India",
    coords: "17.385° N · 78.486° E",
    email: "hemanthreddyannem@gmail.com",
    github: "https://github.com/Hemanth0411",
    linkedin: "https://www.linkedin.com/in/hemanth-reddy-annem",
    now: "Backend Developer at Chryselys",
    openTo: "Open to backend, cloud & applied AI roles",
    summary:
      "I build systems on AWS and own them end to end: the design, the infrastructure code, the data pipeline, the APIs, and the AI features on top.",
    throughLine:
      "I find the thing that was hardcoded and make it a parameter, and build the boundary that makes the parameter safe to change.",
    education: {
      degree: "BS Computer Science (4 year degree)",
      school: "Vishwa Vishwani Institute, Osmania University",
      dates: "Oct 2022 – Sept 2026",
      note: "Full-time regular degree. Final year completed while working full time.",
    },
  },

  stats: [
    {
      value: "860",
      unit: "GB",
      label: "Raw data in an internal benchmark",
      citation: "Measured across 9 fact + 9 dimension tables (21,865 S3 objects).",
    },
    {
      value: "7.2",
      unit: "B",
      label: "Rows in a single partition",
      citation: "7,228,699,136 rows verified directly in a single benchmark partition.",
    },
    {
      value: "~1k",
      unit: "/day",
      label: "Outbound phone screens in the US",
      citation: "Separate Telnyx phone screener — not the 4-region web interview.",
    },
    {
      value: "8,548",
      unit: "",
      label: "Automated tests behind one API",
      citation: "Evidence of test discipline (pytest), including structural source checks.",
    },
  ],

  ways: [
    {
      num: "01",
      title: "Design before code",
      body: "I work out the flow, the data, and what happens when things fail before I write anything. My first two articles are about what went wrong when I skipped a step here.",
      proof: "Documented in essays 01 and 02",
    },
    {
      num: "02",
      title: "Built around the people using it",
      body: "A system that looks spotless to a developer can still be useless to the people it is for. I start from their problem, and I am fine with rough edges they never see.",
      proof: "AWS access tool replaced manual permission requests",
    },
    {
      num: "03",
      title: "Deploy early",
      body: "I get a first version running in a real environment early and improve it there. Some problems only show up once something is deployed.",
      proof: "Access tool: ~6.5 hrs hands-on, then deployed and demoed",
    },
    {
      num: "04",
      title: "Small, separate pieces",
      body: "Each part does one job and talks to the rest through a clear boundary, so one piece can change without breaking the others.",
      proof: "Ports & adapters on the data platform · 300-line file cap at eTeam",
    },
    {
      num: "05",
      title: "Version control as a habit",
      body: "Small, frequent commits, so every change can be traced back and undone if it has to be.",
      proof: "1,221 of 1,222 backend commits since May 2026 on one platform",
    },
    {
      num: "06",
      title: "AI as a tool, not the decider",
      body: "AI helps me write code faster. The design, decisions, and review stay with me. When something breaks, I investigate logs and tradeoffs myself first, decide, and document why.",
      proof: "Essay: AI Didn't Mislead Me. I Let It.",
    },
    {
      num: "07",
      title: "Make it a setting",
      body: "When something is going to change, I make it configuration instead of code, and build what it takes to change it safely.",
      proof: "Region became a setting at eTeam · access rules became table rows",
    },
    {
      num: "08",
      title: "Check cheaply, change one thing",
      body: "Before a big run I run zero-cost checks first. When something fails, I change one variable at a time. A retry that changes nothing is just a second bill.",
      proof: "Zero-cost pre-flight checks before every first large run",
    },
  ],

  debugLoop: [
    {
      step: "01",
      key: "What failed",
      detail: "Read the exact error, status code, or wrong output in logs or DevTools before pasting anything anywhere.",
      example: "S3 returned 503 SlowDown on a small quarantine write — not an out-of-memory error.",
    },
    {
      step: "02",
      key: "Where it comes from",
      detail: "Trace the failing value back to the module or config knob that actually produced it.",
      example: "The write inherited a shuffle-sizing parameter instead of an explicit output partition count.",
    },
    {
      step: "03",
      key: "Why it happens",
      detail: "Separate the symptom (file count) from the controlling variable (commit burst rate).",
      example: "2,168 tiny parquet files finished in 2 seconds. Task slots ÷ task duration overwhelmed S3 prefixes.",
    },
    {
      step: "04",
      key: "Under what conditions",
      detail: "Test which boundary activates the bug — small samples hide scale-only failures.",
      example: "The same write ran cleanly on a smaller cluster in 46 seconds; scaling up 20× made it fail in 2 seconds.",
    },
    {
      step: "05",
      key: "What it depends on",
      detail: "Check blast radius, structural siblings, and alternatives — then decide and record the rationale.",
      example: "Added a structural source-parsing test (0.3 s, zero cost) that fails if any write bypasses the sizing helper.",
    },
  ],

  experience: [
    {
      num: "01",
      period: "May 2026 — Present",
      place: "Hyderabad · Hybrid",
      role: "Backend Developer",
      org: "Chryselys",
      officialTitle: "Designation: Trainee – Backend Developer. Trainee, Associate and Senior Associate are levels; Backend Developer is the role.",
      tags: ["backend", "data", "ai"],
      summary:
        "Sole backend and infrastructure engineer on a pharma data engineering platform — claims vendor stacking at scale first, sales-at-scale on the same stack — built from scratch on AWS.",
      bullets: [
        "Designed a ports and adapters architecture. Six of the ten pipeline stages can run on Spark or Athena, picked per stage at launch.",
        "Wrote the infrastructure as code in Terraform: 99 .tf files (~10,800 lines) across development and staging.",
        "Built a ten-stage pipeline on AWS Glue (PySpark, Spark SQL) and Athena over a partitioned S3 lakehouse. Measured through core early and mid-pipeline stages on an 860 GB internal benchmark with 7.2B rows in one partition.",
        "Built a custom DAG orchestrator on DynamoDB and EventBridge, with atomic per-stage leases, double-dispatch protection, a reconcile tick, and SQS queues backed by dead-letter queues.",
        "Built the REST API layer on API Gateway and Lambda, with Cognito authentication and fail-closed RBAC across 23 route call sites, backed by 8,548 automated tests.",
        "Built the LLM step that maps each new data source onto the platform's common data model, and the platform's AI chat assistant end to end.",
        "Handled most frontend feature work in React and Next.js (139 of 140 commits), including 100% of the backend integration layer.",
        "Built a multi-account cloud cost dashboard (hackathon Oct 2026, extended through Nov 2026; 140 of 141 commits mine). Grants are injected in SQL before cost rows return; live reads are AWS (Azure adapter written, not connected).",
      ],
      stack: ["Python", "PySpark", "AWS Glue", "Athena", "Lambda", "DynamoDB", "EventBridge", "SQS", "Cognito", "Bedrock", "Terraform", "Next.js"],
      caveat: "Environments: development & staging. Validated internally; not in general use yet.",
    },
    {
      num: "02",
      period: "Aug 2025 — May 2026",
      place: "Remote",
      role: "AI Engineer",
      org: "eTeam",
      officialTitle: "Official title: AI Engineer Intern. Full-time, salaried role (4 Aug 2025 – 1 May 2026).",
      tags: ["backend", "ai"],
      summary:
        "Second AI engineer hired by eTeam (while still in college), working exclusively on eTeam projects alongside a partner AI team. Backend work ran Python (FastAPI) and TypeScript (Cloudflare Workers) side by side, plus voice AI and automation across recruiting.",
      bullets: [
        "Built and maintained Python APIs with FastAPI, Swagger docs, and CI/CD across three environments.",
        "Extended a colleague's careers-page voice interview (ElevenLabs), live in four regions (US, India, APAC, EMEA) handling 30–200+ interviews a month. Built the multi-region layer, async rework, unified storage, routing, OTP auth, and LLM-generated screening reports tuned with Langfuse.",
        "Turned region into configuration instead of copying code, letting one function serve four regions cleanly.",
        "Reworked sequential calls into an async pipeline that recovers interrupted runs without losing data, cutting third-party API calls by ~30%.",
        "Worked on a separate outbound phone screener on Telnyx handling 1,000+ calls a day in the US only (50–100 candidates for 10–30 new jobs/day). Built its report pipeline and other parts, helping end a third-party screening contract.",
        "Built an internal voice-agent management tool with prompt versioning, diffs, audit trail, and RBAC.",
        "Built TypeScript services on Cloudflare Workers (D1, R2, Hyperdrive for PostgreSQL), including a scoped secrets config manager and MCP servers (one generates formatted PDF/Word documents).",
        "Mentored two interns.",
      ],
      stack: ["Python", "FastAPI", "TypeScript", "Cloudflare Workers", "PostgreSQL", "ElevenLabs", "Telnyx", "MCP", "n8n", "Docker"],
      caveat: "Two distinct voice systems: web interview (4 regions, 30–200+/mo) vs phone screener (US only, 1,000+/day).",
    },
    {
      num: "03",
      period: "Apr 2025 — Jun 2025",
      place: "Remote",
      role: "AI Agent Developer Intern",
      org: "Secnode",
      officialTitle: "Internship (April – June 2025).",
      tags: ["ai", "backend"],
      summary:
        "Built two AI agents for automated QA testing — one for Android apps and one for web pages — both running in Docker.",
      bullets: [
        "The Android agent reads the screen via ADB, uses a vision-language model through LangChain to decide the next action, and executes it on the device.",
        "In month two, rebuilt it on ideas from the AppAgent research paper. It outperformed the first version, instilling a day-one habit of surveying prior art.",
      ],
      stack: ["Python", "LangChain", "ADB", "Flask", "Docker"],
      caveat: "Learned: survey prior art before writing line one.",
    },
  ],

  configThroughLine: [
    { when: "2025–26", where: "eTeam · Web interview", move: "Made region a parameter from config to API URLs — one code path serves US, India, APAC, and EMEA." },
    { when: "2025–26", where: "eTeam · Config manager", move: "Per-application API keys in D1 scoped to only that app's secrets — blast radius designed in." },
    { when: "2025–26", where: "eTeam · Agent tool", move: "Prompts became versioned, diffable, audited data under RBAC rather than hardcoded strings." },
    { when: "2026", where: "Chryselys · Data platform", move: "Hand-written scripts became one CDM-driven pipeline parameterized by each project's source set." },
    { when: "2026", where: "Chryselys · Dual-engine resolver", move: "Six of ten pipeline stages pick Spark or Athena at launch from a stage-capability catalog." },
    { when: "2026", where: "Chryselys · Access automation", move: "Access policy became DynamoDB rows evaluated live — rules take effect with zero deploys." },
    { when: "2026", where: "Chryselys · Cost dashboard", move: "Per-user visibility became grant rows (account, service, window) injected straight into SQL." },
  ],

  cases: [
    {
      id: "pharma-platform",
      num: "01",
      title: "Pharma data engineering platform",
      subtitle: "Backend & AWS platform · Chryselys · 2026",
      tags: ["backend", "data", "ai"],
      myth: "Scaling up workers fixes slow writes and disk spills — and 10× headroom sizing must be right.",
      reality:
        "Small files finished in 2 s and overwhelmed S3 with 503 SlowDown; scaling up actually triggered it until output partitioning was separated from shuffle partitions. Separately, a 10× sizing constant four plans built on was disproved two independent ways (measured 1.0× / 0.25× shrink), and 800 DPU beat 120 DPU by 2.4× cheaper and 13× faster on identical work.",
      body: [
        "Every data engagement used to be a fresh set of hand-written scripts with source names and storage paths baked in. The platform turns an engagement into configuration: one generic pipeline driven by the project's sources and a common data model.",
        "I built the Terraform (99 .tf files, ~10,800 lines across dev & staging), a custom DAG orchestrator on DynamoDB + EventBridge with atomic leases and a 2-minute reconcile tick, fail-closed Cognito/RBAC APIs, and an LLM step mapping new sources onto the common data model.",
        "Along the way, correctness outranked cost: one table showed 68 distinct diagnosis codes across 7.23B rows while the same source array on another table yielded 601 codes from 47k rows — proving the defect internally within the same run.",
      ],
      facts: [
        ["Role", "Sole backend & infrastructure engineer"],
        ["Scale", "860 GB raw benchmark · 7.2B rows in one partition"],
        ["Stack", "PySpark, Athena, Glue, Lambda, DynamoDB, EventBridge, Iceberg, Terraform"],
        ["Status", "Development & staging · validated internally (measured through core early and mid stages)"],
      ],
      marginNote: "Commit history: 1,221 of 1,222 backend commits since May 2026. Zero-cost structural source test catches unsized writes in 0.3 s.",
    },
    {
      id: "voice-interviews",
      num: "02",
      title: "Voice interviews in four regions",
      subtitle: "AI voice systems · eTeam · 2025–26",
      tags: ["backend", "ai"],
      myth: "Four regions require four forks — and async only matters at massive scale.",
      reality:
        "The work was finding every place that quietly assumed one region and making instance a parameter. Async wasn't about throughput; it was about interrupted runs losing everything halfway through a chain of sequential calls.",
      body: [
        "As the second AI engineer hired by eTeam (collaborating closely with the first hire and a partner AI team), I extended a colleague's careers-page web interview (ElevenLabs), taking it from one region to four (US, India, APAC, EMEA) handling 30–200+ interviews a month. I built the multi-region layer, async recovery pipeline, unified storage, routing, OTP auth, and LLM-generated screening reports tuned in Langfuse.",
        "Caching responsible records locally cut third-party API calls by ~30%. Separately, I also worked on eTeam's outbound phone screener on Telnyx (US only, 1,000+ calls a day), building its report pipeline and other parts — letting the company end a third-party screening contract.",
      ],
      facts: [
        ["Web interview", "30–200+ interviews/month · US, India, APAC, EMEA (ElevenLabs)"],
        ["Phone screener", "1,000+ calls/day · US only (Telnyx, separate system)"],
        ["Effect", "~30% fewer third-party API calls · ended external screening contract"],
        ["Stack", "Python, FastAPI, PostgreSQL, ElevenLabs, Telnyx, Langfuse"],
      ],
      marginNote: "Known trade-off documented openly: the ATS acts as a hard single point of failure without local buffering.",
    },
    {
      id: "aws-access",
      num: "03",
      title: "Time-bound AWS access, as data",
      subtitle: "Internal access automation · Chryselys · 2026",
      tags: ["backend", "ai"],
      myth: "Every permission policy change needs a code edit, PR, and redeploy.",
      reality:
        "Access rules are DynamoDB rows, not conditionals. In the demo, adding one allow rule in the UI flipped a previously escalated request to auto-approved on resubmission — zero deploy.",
      body: [
        "Requesting AWS permissions used to be manual. I built an internal service where policy lives as rows. A declarative rule engine auto-approves what policy permits and escalates the rest to a reviewer alongside a recommendation drafted by Amazon Bedrock.",
        "Approved permissions are time-bound and least-privilege, scoped down to a single table or Glue job, and scheduled to expire cleanly via EventBridge Scheduler.",
      ],
      facts: [
        ["Built", "Solo, ~6.5 hours of hands-on work"],
        ["Status", "Deployed & demoed to DevOps and leadership; pending formal review"],
        ["Stack", "Lambda, API Gateway, DynamoDB, IAM, Bedrock, EventBridge Scheduler, Next.js"],
      ],
      marginNote: "Important distinction: demoed and one director on board — has not replaced the manual process yet.",
    },
    {
      id: "cost-dashboard",
      num: "04",
      title: "Cloud cost, scoped in the query",
      subtitle: "Multi-account cost dashboard · Chryselys · Oct 2026",
      tags: ["backend", "data", "ai"],
      myth: "A standard rolling median detects anomalies — and LLMs can summarize numbers directly.",
      reality:
        "For services that only bill on some days, empty zero days dragged the rolling median to zero, blinding the detector. Scoring active days caught a real Glue jump. Meanwhile, the API computes every figure; Bedrock only picks the wording.",
      body: [
        "When AWS accounts aren't inside one Organization, Cost Explorer and Budgets stop at each payer. I built one dashboard that ingests daily cost per registered account and routes every read through one module injecting caller grants (account, optional service, optional time window). No grants means zero rows leave Postgres.",
        "Assume-role is the default credential path; when a stored key is the only option, Postgres keeps only the Secrets Manager ARN, never the key. Superadmin reads are audited, not silent.",
      ],
      facts: [
        ["Role", "Hackathon build, extended Nov 2026 · 140 of 141 commits mine"],
        ["Scope", "Live reads are AWS. Azure adapter written & unit-tested; not connected"],
        ["Status", "Deployed in its own dev account for demo; not a production platform"],
        ["Stack", "FastAPI, Lambda, PostgreSQL, API Gateway, Cognito, Terraform, Next.js"],
      ],
      marginNote: "An honest note: 18 earlier findings were deleted with their source account rows; an empty feed afterwards is a true empty.",
    },
  ],

  sideProjects: [
    {
      title: "Railway Control Room",
      year: "2026",
      summary:
        "Creates one sandbox service on Railway, deploys it, and surfaces true state (build, deploy, running, failed, crashed) with matching logs and controls. Pure TypeScript domain logic with tests and a server-side check rejecting duplicate deploys.",
      stack: ["TypeScript", "Railway GraphQL API", "OAuth"],
      url: "https://github.com/Hemanth0411/railway-control-room",
      linkLabel: "GitHub",
    },
    {
      title: "Vishleshana",
      year: "2026",
      summary:
        "A tool for reading an unfamiliar Python codebase. Parses source into a dependency graph, flags complex modules, locates entry points, proposes a reading order, and answers questions with an LLM. Sanskrit for analysis.",
      stack: ["Python", "Streamlit", "LLM (NVIDIA NIM)"],
      url: "https://github.com/Hemanth0411/vishleshana",
      linkLabel: "GitHub",
    },
  ],

  articles: [
    {
      id: "ai-lazy",
      title: "AI Getting Smarter Is Not the Risk. Getting Lazy Is.",
      platform: "LinkedIn",
      date: "2026-12-25",
      read: 3,
      url: "https://www.linkedin.com/pulse/ai-getting-smarter-risk-lazy-hemanth-reddy-annem-3uphf",
      summary:
        "AI tools are capable enough to build fast, which makes intellectual laziness easy to miss. On checking DevTools and weighing tradeoffs before asking AI to connect the dots.",
      paragraphs: [
        "There is a Chinese slang term called \"salted fish\" (xiányú). It describes someone who just lies there, waiting for things to happen without putting in any effort.",
        "That is what I think AI is slowly making a lot of us feel like mentally.",
        "We are getting intellectually lazier. Instead of working through why something makes sense, it has become much easier to wait for AI to hand us a conclusion and move on.",
        "Of course, this does not count the folks who were already too lazy to Google anything even before AI existed. They were already maxed out, so AI cannot really make them any lazier.",
        "For the rest of us, the habit is easy to miss because it feels harmless at first.",
        "It is easy to slip into during normal conversations. You get asked a question, paste it into AI, and feel tempted to send the answer right back without reading or understanding it properly. Doing that once in a while is fine. The problem is when it turns into a habit, because we stop thinking through what the right question even is. We ask before we think.",
        "The same shortcut shows up in debugging. When a small backend issue shows up from the frontend, the easiest move now is to just paste it in and let AI figure it out. I still try to open developer tools, check the logs, find the actual error, and figure out as much as I can first. Only after that do I take it to AI to fill the gaps or correct me.",
        "Going straight to AI might solve the bug, or it might not, but either way you learn nothing. When you dig into the error yourself first and then use AI, you actually learn, remember, and understand why it broke.",
        "Part of why this keeps happening is that AI today is genuinely smart and capable. It can build full features and handle big changes in minutes. Because of that, the old advice to slow down and understand every single line bit by bit does not really hold up anymore. Doing that slows everything down completely.",
        "At the same time, moving fast and blindly saying yes to the first answer has its own price. Everything looks fine until bugs and issues show up that feel like they popped out of nowhere. When a tool is this capable, skipping the thinking just means building the wrong thing faster.",
        "I still use AI every day. The tool is great. What matters more is how we use it.",
        "For me, the only way I avoid becoming a complete salted fish is to stop and think before I start anything. I try not to say yes to the first answer. I debate with myself first, write down raw ideas (feasible, unfeasible, or completely unrealistic), and analyze them on my own.",
        "While doing that, I check a few simple things. Is this actually better? What are the pros and cons? I write them down instead of keeping them in my head. I also look at the short-term complications and the long-term ones, whether I should take a detour or not, and whether the choice I am making will make things unnecessarily complicated later. Only after that do I ask AI to connect the dots.",
        "And even this is not perfect. You will still find bugs. You will still find issues.",
        "I have not figured out how to get rid of this feeling completely, so I am not in a position to lecture anyone or hand out a cure. Mostly, I just wanted to put a name to it, because once you notice yourself turning into a salted fish, it is a little easier to catch it.",
        "If you have found your own ways to keep your thinking sharp while still moving fast with AI, I would genuinely like to hear them.",
      ],
    },
    {
      id: "good-system",
      title: "I Designed a Good System That Couldn't Exist",
      platform: "LinkedIn",
      date: "2026-01-14",
      read: 2,
      url: "https://www.linkedin.com/pulse/i-designed-good-system-couldnt-exist-hemanth-reddy-annem-kixic",
      summary:
        "A system that works on its own can still fail where it has to live. On the constraints I ignored while designing a clean, self-sufficient tool for an existing workspace.",
      paragraphs: [
        "I designed a system that worked.",
        "The logic was sound, the flow made sense, and the system could operate independently. It satisfied all the requirements and even went beyond them on paper.",
        "Yet it could not exist.",
        "The problem wasn't the system itself. It was the constraints I ignored.",
        "While building it, I focused on making the system clean and self-sufficient. I treated it like a standalone product when in reality, it was a tool meant to live inside an existing workspace. That difference mattered more than I realized.",
        "A system that works in isolation can still fail in reality.",
        "Most systems are not built to live alone. They inherit constraints from where they operate, what they integrate with, and what already exists around them. If these constraints are ignored, the system does not get better. It becomes incompatible.",
        "I had to rebuild the system multiple times before this became clear. I was doing the right thing, but not in the right way. Until the constraints were understood, no version of the system could move forward.",
        "Now, before building anything, I think first about where the system will live, who it is for, what it depends on, and what boundaries it must respect.",
        "A system is not defined by how well it works on its own, but by how well it fits into the reality it is meant to work in.",
        "Constraints do not limit a system.",
        "They make it real.",
      ],
    },
    {
      id: "ai-didnt-mislead",
      title: "AI Didn't Mislead Me. I Let It.",
      platform: "LinkedIn",
      date: "2026-01-07",
      read: 3,
      url: "https://www.linkedin.com/pulse/ai-didnt-mislead-me-i-let-hemanth-reddy-annem-nkwqc",
      summary:
        "The system design was right. The database schema, which I accepted from an AI without checking it against basic ER rules, was not. What that taught me about reviewing generated work.",
      paragraphs: [
        "I was assigned to design an end-to-end system. This included how different parts of the system should work, how data should move from one place to another and how the overall flow should work. I designed the flow myself, and was very confident about it. The logic made sense, the flow was correct and the components were connected properly.",
        "The mistake didn't happen at the system level.",
        "It happened at one specific place, the database schema.",
        "While designing the database, I blindly trusted AI. The structure it developed looked reasonable at first glance so I accepted it without questioning it deeply. I made changes to it. I refined it step by step, to suit the system design, but I didn't properly validate it against basic ER (Entity Relationship) principles. Because of that I ended up with a schema that did not even follow the basic principles of entity relationship and data modeling rules.",
        "The system logic was right, but the foundation underneath wasn't.",
        "During review, the schema was rejected. I was asked to explain certain design decisions, relationships between entities, why specific structures existed. I did not realize it at that time what is wrong with the schema that I had designed because all the tables that were in there made sense to me, but I understood they are not meant to live long if they do not follow the basic principles.",
        "At that point it became clear that the problem was that I had trusted AI output in an area where I fully didn't understand the underlying principles myself.",
        "After that I went back to basics. I started learning what ER diagrams actually represent, why the entities are defined the way they are, how relationships should be modeled, how cardinality works and why constraints exist. I also realized I had made several beginner mistakes including creating multiple tables of the same entity, unnecessary relationships, and overlooking structural rules that are fundamental to database design.",
        "Once I understood those principles, the mistakes and the original schema became obvious. It was not just slightly wrong — it was structurally incorrect, and no matter how good the system logic was, with a weak foundation beneath it, it would break or not last long.",
        "I redesigned the database schema again, this time manually and carefully. Every entity had a clear reason to exist, every relationship followed ER rules, naming, constraints and structure were all intentional. I still used AI, but differently this time: it does not decide for me, it assesses my decisions — validating ideas, exploring alternatives, and moving faster instead of replacing my understanding.",
        "That experience changed how I think about using AI.",
        "When you use AI to do something, you must first understand the principles behind what you're doing. You don't need to know every intricate detail, but you need to know what makes something correct. If you are not able to judge whether an output is right or wrong, blindly trusting AI to generate it is even more dangerous.",
        "AI can generate confident-looking answers very easily, but if you don't understand the rules, you won't be able to tell whether AI is leading you down the right path. In that situation, AI is not assisting you — it's leading in the wrong direction.",
        "And that's exactly what happened to me.",
        "AI didn't mislead me. I let it by approving something I wasn't able to judge at the time.",
        "I still use AI every day. It is a powerful tool. But I no longer outsource understanding: core decisions, especially around architecture and data modeling, remain human. AI works within the boundaries that I define.",
        "That shift — from letting AI lead you to consciously leading AI with proper constraints — has made all the difference.",
      ],
    },
  ],

  toolkit: [
    { group: "Languages", items: ["Python", "TypeScript", "SQL", "PySpark"] },
    { group: "Backend", items: ["FastAPI", "REST API design", "Auth & RBAC", "Event-driven design", "Idempotency & recovery", "PostgreSQL", "pytest"] },
    { group: "Cloud & infrastructure", items: ["AWS", "Glue", "Athena", "Lambda", "API Gateway", "S3", "DynamoDB", "RDS", "SQS", "EventBridge", "Cognito", "IAM", "Terraform", "Docker", "CI/CD", "Cloudflare Workers"] },
    { group: "Data", items: ["Spark tuning", "Lakehouse design", "Apache Iceberg", "Entity resolution", "Cost modelling"] },
    { group: "Applied AI", items: ["LLM APIs", "Amazon Bedrock", "MCP servers", "Voice agents", "LangChain", "Langfuse", "n8n"] },
    { group: "AI dev tools", items: ["Cursor", "Claude Code", "Windsurf", "GitHub Copilot", "Codex", "Antigravity"] },
    { group: "Frontend", items: ["React", "Next.js", "Tailwind", "API integration"] },
  ],

  community: {
    eventTitle: "Crackathon · Dec 2024",
    headline: "Organised my college's first hackathon",
    caption: "The organising team, Crackathon, December 2024",
    photo: "../shared/hackathon.jpg",
    photoAlt: "The organising team of Crackathon on stage at Vishwa Vishwani Institute, December 2024",
    copy: [
      "24 hours, more than 200 participants, run entirely by students. I was the overall manager: the submission process, the wifi the whole room depended on, coordination between teachers, class heads and participants, and stage announcements.",
      "We planned for what could go wrong in advance, so the problems that came up never stopped the event. It taught me that a plan is judged by what happens when something breaks.",
    ],
    eventLink: "https://www.instagram.com/p/DD_jSY4yi5K/",
    club: {
      period: "Community · 2024 – 2025",
      name: "Codexp Club",
      body: "Co-founded the college's technical club and served as Technical Head. Set up member selection and ran Skillverse, a learning cohort ending in a project demo day.",
      link: "https://www.instagram.com/p/DFa4VLhTDOy/",
    },
  },
};

