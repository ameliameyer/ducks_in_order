/* Guided assignments use a new independent account-scoped record family. */
(()=>{'use strict';
const PROJECT_ASSIGNMENTS=[
  {
    "id": "commerce-01",
    "title": "Clarify the business request",
    "lesson": "career-and-research-practice-framing-analytical-questions",
    "brief": "The head of e-commerce says: “Sales seem inconsistent and customers are complaining about deliveries. Which products and customer groups should we focus on, and can we get a reliable dashboard?”",
    "concept": "Separate the business decision from the data requirement. Identify grain, audience, scope, assumptions and success criteria before choosing a solution.",
    "example": "A rise in complaints may be due to increased order volume rather than worsening service. The complaint rate needs an eligible denominator and a period.",
    "task": "Draft a stakeholder reply and one-page analytical brief. Ask about sales definition, order eligibility, delivery SLA, customer identity, time period, audience and actions. Identify questions the data might not answer.",
    "question": "Why isn't total sales alone enough to identify the cause of a business problem?",
    "answer": "It can change because of order counts, mix, order sizes, status rules, or data coverage. It also doesn't measure delivery or customer experience.",
    "hint": "Write a question for each ambiguity rather than guessing.",
    "criteria": "Define audience and decision; document at least five clarifying questions; propose scope and limitations",
    "resources": []
  },
  {
    "id": "commerce-02",
    "title": "Investigate data availability and feasibility",
    "lesson": "statistics-data-collection-and-measurement-quality",
    "brief": "Find out what you can actually measure before promising a dashboard.",
    "concept": "A relational source has separate datasets with different grains and keys. Public data need source documentation, coverage and reuse checks.",
    "example": "Olist provides anonymized historical transactions, not Sony data. Customer order identifiers differ from persistent customer identifiers. There are no actual campaign impressions or ad costs in the core dataset.",
    "task": "Download the original nine CSVs from Olist on Kaggle (an account may be required), inspect headers and sample rows, record download date/version, license and size. Inventory orders, items, customers, products, sellers, payments, reviews, geolocation and category translation. Record which questions are unsupported, including conversion, campaign ROI and profit. Check rights before public redistribution.",
    "question": "Can you calculate conversion rate from completed orders alone?",
    "answer": "No. The denominator needs visitors, eligible sessions or another defined exposed population. Orders alone cannot supply it.",
    "hint": "Do not skip geolocation just because it is large; decide whether to use or defer it and explain why.",
    "criteria": "Inventory actual files and fields; verify access license and dates; propose feasible questions; list unavailable metrics and alternatives",
    "resources": [
      [
        "Olist dataset and documentation",
        "https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce"
      ]
    ]
  },
  {
    "id": "commerce-03",
    "title": "Define KPIs and confirm the scope",
    "lesson": "statistics-data-collection-and-measurement-quality",
    "brief": "Agree on a plan with the business before building.",
    "concept": "A KPI is a precisely defined aggregation with a grain, eligibility rule, time basis and unit.",
    "example": "Item price totals measure merchandise value, not profit or necessarily recognized revenue; payment totals may include freight and multiple payment rows. Delivery rate excludes orders without an observed delivery when measuring punctuality among delivered orders.",
    "task": "Create metric contracts for order count, merchandise value in BRL, average merchandise value per eligible order, late delivery rate, average review score, repeat-customer rate. Explicitly document included statuses, missing-date treatment, cohort window, time grain and currency. Decide how partial months are represented. Draft stakeholder confirmation.",
    "question": "What is wrong with reporting a late rate using all orders as the denominator?",
    "answer": "It mixes orders that cannot yet be evaluated or were canceled with known deliveries, unless the metric explicitly treats those as failure. Report coverage separately.",
    "hint": "Use numerator, denominator, filter, aggregation and unit for each metric.",
    "criteria": "Write six KPI definitions; document scope and date rules; acknowledge unavailable profit and conversion metrics; record confirmation or assumptions",
    "resources": []
  },
  {
    "id": "commerce-04",
    "title": "Set up Databricks and your workspace",
    "lesson": "sql-ctes",
    "brief": "Create a reproducible sandbox for the project; Databricks is the primary SQL environment.",
    "concept": "A catalog contains schemas; schemas contain tables and views. Delta tables provide transactional storage. Compute executes queries; storage persists separately.",
    "example": "Create a project catalog if permitted; otherwise use an existing writable catalog. Separate bronze, silver and gold schemas. USE CATALOG and USE SCHEMA control context.",
    "task": "Create a Databricks Free Edition account, locate SQL editor/warehouse and a notebook, open Catalog, create three project-specific schemas in a writable catalog, run SELECT current_catalog(), current_schema(), and record names. Create a local Git project with sql/, docs/, outputs/ and .gitignore for source data/secrets. Do not buy a workspace or enable paid compute.",
    "question": "Why separate schemas instead of storing every table in one place?",
    "answer": "It distinguishes raw lineage, cleaned entities and business-facing outputs, making changes and validation easier.",
    "hint": "Free Edition has serverless quotas; use the existing catalog if creation is unavailable. Upload from your computer, not external notebook requests.",
    "criteria": "Run a SQL query; record workspace catalog and schemas; establish repository structure; document free-tier constraints",
    "resources": [
      [
        "Databricks Free Edition",
        "https://www.databricks.com/learn/free-edition"
      ],
      [
        "Free Edition limitations",
        "https://docs.databricks.com/gcp/en/getting-started/free-edition-limitations"
      ],
      [
        "Upload CSV files and save tables",
        "https://docs.databricks.com/gcp/en/getting-started/import-visualize-data"
      ]
    ]
  },
  {
    "id": "commerce-05",
    "title": "Ingest the raw data and prove row counts",
    "lesson": "sql-ctes",
    "brief": "Engineering has delivered source files. Load them without silently changing their meaning.",
    "concept": "Bronze captures source records and provenance. Explicit schemas or careful type review prevent accidental stripping of leading zeros, timestamp parsing and precision loss.",
    "example": "ZIP prefixes are identifiers, not quantities. Read them as text or preserve/pad documented five-digit representation. Prices should use suitable decimal precision in Silver.",
    "task": "Upload the CSVs via the workspace UI to a volume or import as tables in Bronze. Use header-aware parsing (review quoted review text/newlines); preserve originals and record raw table names, source filename and load timestamp where feasible. Verify each table's row count against a local CSV-aware parser, not physical line count. Inspect schema and bad records.",
    "question": "What could go wrong if every field uses automatic type inference?",
    "answer": "Identifiers may lose leading zeros, decimals may become floating-point values, and unusual timestamps may become null or parse incorrectly.",
    "hint": "Load a small table first; test SELECT COUNT(*) and DESCRIBE before the next file.",
    "criteria": "Create raw tables for core sources; document geolocation handling; reconcile parsed row counts and schema; retain original source records",
    "resources": [
      [
        "Upload CSV files and save tables",
        "https://docs.databricks.com/gcp/en/getting-started/import-visualize-data"
      ]
    ]
  },
  {
    "id": "commerce-06",
    "title": "Profile quality and establish grain",
    "lesson": "sql-query-grain-and-join-duplication",
    "brief": "A stakeholder says their current dashboard has conflicting totals. Investigate before joining.",
    "concept": "Grain is what a row represents. A primary-key candidate must be tested for both uniqueness and nulls; foreign-key checks detect unmatched records.",
    "example": "SELECT order_id, COUNT(*) AS n FROM bronze.orders GROUP BY order_id HAVING COUNT(*) > 1; A clean result is evidence, not a guarantee for future loads.",
    "task": "Build a SQL quality report for every source: row counts, candidate keys, nulls, distinct values, invalid numeric ranges, date ranges/status counts and unmatched IDs. Distinguish order_id, (order_id, order_item_id), payment sequence, customer_id, customer_unique_id, review identity and repeated postal prefixes. Inspect actual results instead of assuming errors exist.",
    "question": "Why is COUNT(DISTINCT key) = COUNT(*) not sufficient on its own?",
    "answer": "It can establish uniqueness/non-null for a single key, but does not establish the intended grain, correct business identity, or referential integrity; composite keys need explicit checks.",
    "hint": "Use GROUP BY and HAVING, COUNT(*) - COUNT(column), and LEFT ANTI JOIN for missing references.",
    "criteria": "Produce profiling notebook or SQL script; identify grain per table; quantify observed anomalies; prioritize cleanup actions",
    "resources": []
  },
  {
    "id": "commerce-07",
    "title": "Clean and standardize Silver entities",
    "lesson": "statistics-missing-data-mechanisms",
    "brief": "Prepare trustworthy tables without erasing inconvenient records.",
    "concept": "A null may mean unknown, unavailable or not applicable. A data contract distinguishes all three. Deduplication requires a defensible tie-breaker.",
    "example": "A canceled order with no delivery date is not necessarily corrupt. A delivered order lacking a delivery timestamp is a data-quality exception. A missing translation can retain the original label.",
    "task": "Build typed silver orders, customers, products, order_items, payments and reviews using TRY_CAST or safe parsing where appropriate. Standardize categories with a left join to translations, preserve original values, flag unknowns, normalize status, and enforce documented keys. Quarantine invalid rows with reasons rather than deleting them invisibly. For repeated review IDs investigate whether they represent duplicate records or legitimate multiple reviews; document selection logic.",
    "question": "Why is SELECT DISTINCT not a universal deduplication strategy?",
    "answer": "It removes identical selected rows, not necessarily duplicate business entities; it can conceal competing versions or remove valid repeated events.",
    "hint": "Create before/after counts and exception flags; avoid filling all missing numbers with zero.",
    "criteria": "Implement Silver transformations; document null handling and dedup rules; reconcile rejected and retained rows; preserve lineage",
    "resources": []
  },
  {
    "id": "commerce-08",
    "title": "Advanced SQL: safe joins and reconciliation",
    "lesson": "sql-query-grain-and-join-duplication",
    "brief": "Revenue doubled in an analyst's query after adding payment and review details. Find and correct the bug.",
    "concept": "Independent one-to-many tables can multiply each other. Aggregate to a common grain before joining; do not use DISTINCT to hide inflation.",
    "example": "An order with 2 item rows, 3 payment rows and 2 reviews produces 12 rows in a raw three-way join. The correct order-level mart should still have one row for that order.",
    "task": "Intentionally create the naive join on a small sample and quantify fanout versus source. Then use separate CTEs aggregating items, payments and reviews by order_id; left join to validated orders. Compare each total with the independent source at matching eligibility. Build a reconciliation query identifying unmatched keys and differences.",
    "question": "Why can SUM(DISTINCT payment_value) still be incorrect?",
    "answer": "Two legitimate payments can have the same value; DISTINCT would discard one. Aggregate using payment grain and order key.",
    "hint": "Start each CTE with an explicit grain comment; test uniqueness before joining.",
    "criteria": "Demonstrate fanout; design corrected CTE query; reconcile item and payment totals; test order grain and unmatched records",
    "resources": []
  },
  {
    "id": "commerce-09",
    "title": "Advanced SQL: windows and customer history",
    "lesson": "sql-ctes",
    "brief": "Marketing wants first-time versus returning buyers and the three most valuable categories each month.",
    "concept": "Window functions compute across a partition without collapsing rows. ROW_NUMBER selects a sequence, LAG compares previous rows, and DENSE_RANK handles ties.",
    "example": "ROW_NUMBER() OVER (PARTITION BY customer_unique_id ORDER BY purchase_ts, order_id) produces a deterministic purchase number for eligible orders; not customer_id if it changes per order.",
    "task": "Use the validated order mart to calculate first/next purchase dates, days between purchases, purchase sequence and first-time/returning classification. Use a separate item-grain category mart to rank top categories per month, with an explicit tie rule. Compare a rolling 3-month total with a month-to-month change. Ensure missing periods use a calendar spine or document gaps.",
    "question": "How do ROW_NUMBER, RANK and DENSE_RANK behave when values tie?",
    "answer": "ROW_NUMBER assigns separate positions; RANK gives tied rows the same rank and leaves gaps; DENSE_RANK leaves no gaps. A deterministic secondary sort can break ties when desired.",
    "hint": "Use CTEs for monthly aggregates before window ranking. Specify ROWS frames rather than relying on defaults.",
    "criteria": "Build three window queries; verify deterministic ordering; explain ties; check time gaps and customer key",
    "resources": []
  },
  {
    "id": "commerce-10",
    "title": "Advanced SQL: cohorts and segmentation",
    "lesson": "sql-ctes",
    "brief": "Customer Success needs to understand repeat buying and identify valuable customer groups.",
    "concept": "Cohort analysis compares customers by their first observed purchase; censoring means late cohorts have less follow-up. RFM uses recency, frequency and monetary value to describe behavior.",
    "example": "A cohort with 2 months of history cannot be compared fairly with a cohort observed for 12 months. A customer with no repeat purchase isn't necessarily churned.",
    "task": "Create cohort month and months-since-first-purchase using Databricks SQL; compute cohort retention as distinct returning customers / eligible original cohort size. Build RFM using a documented as-of date and purchase eligibility. Assign transparent segments with CASE or NTILE, and profile segment sizes. Explain left/right censoring and why this data cannot measure marketing causality.",
    "question": "What changes if you calculate retention using customer_id rather than customer_unique_id?",
    "answer": "Order-specific customer IDs may make repeat purchasers appear unique, undercounting retention. Validate the persistent identifier first.",
    "hint": "Compute fixed cohort size in one CTE and activity by cohort and month in another; exclude unobservable future cells.",
    "criteria": "Produce cohort matrix query; create customer segments; validate denominators; document time-window bias",
    "resources": []
  },
  {
    "id": "commerce-11",
    "title": "Build business-ready Gold models",
    "lesson": "sql-query-grain-and-join-duplication",
    "brief": "The BI team needs stable sources for dashboards without reimplementing SQL logic.",
    "concept": "A fact table represents measurable events at a declared grain; dimensions supply descriptive context. Different grains need separate facts or carefully designed aggregates.",
    "example": "One row per order can support customer-level and delivery KPIs. Category merchandise value needs item-grain data. Payment methods require payment-grain data; order counts are distinct when grouped by category.",
    "task": "Create Gold order, item/category and customer snapshot views or Delta tables plus a date dimension/month summary. Establish model keys, measure ownership, filter rules and grain. Include completed/eligible flags and late indicator, review aggregation rule, currency and data coverage. Draw a lineage map from raw to dashboard.",
    "question": "Why is order count not additive across product categories?",
    "answer": "An order can contain products from more than one category, so summing category order counts double-counts shared orders.",
    "hint": "Keep measures at their natural granularity; use count distinct or partitioned allocation only when the business has agreed.",
    "criteria": "Build Gold tables or views; validate grains and metric contracts; document dimensions and lineage; reconcile to Silver",
    "resources": []
  },
  {
    "id": "commerce-12",
    "title": "Trend and root-cause investigation",
    "lesson": "python-visualization-and-eda",
    "brief": "Sales fell in a month and delivery complaints rose. Determine what the evidence supports.",
    "concept": "Descriptive analysis decomposes change and tests competing explanations, rather than confusing correlation with cause.",
    "example": "Total merchandise value can be decomposed into order volume × average value, assuming consistent scope. Late delivery by state may reflect different seller mix and sample sizes.",
    "task": "Compare complete months with order volume, merchandise value, order value and late rate. Break down by category, customer state and seller where supported; inspect sample sizes and outliers, review scores versus lateness, and missing or partial source coverage. Produce a ranked findings memo with alternative explanations and uncertainty.",
    "question": "If late deliveries have lower review scores, does lateness cause lower scores?",
    "answer": "Not necessarily. Product quality, seller and customer mix, selection into reviewing and other confounders can influence both.",
    "hint": "Check missing period coverage and denominator changes before interpreting a sharp trend.",
    "criteria": "Produce trend and driver queries; quantify at least three findings; reconcile totals; include limitations",
    "resources": []
  },
  {
    "id": "commerce-13",
    "title": "Performance and SQL debugging",
    "lesson": "sql-ctes",
    "brief": "A dashboard query is slow and a teammate asks you to optimize it.",
    "concept": "EXPLAIN and query profiles reveal scans, exchanges and join strategy. Spark SQL typically uses distributed execution, so reducing input and shuffles matters; there is no assumption of SQL Server-style indexes.",
    "example": "EXPLAIN FORMATTED SELECT ...; compare a raw wide join to pre-aggregated facts; avoid SELECT * and unnecessary large sorts.",
    "task": "Capture query plan and measured runtime for a representative query. Rewrite with narrow columns, early safe filters and appropriate grain; compare identical output before and after. Identify a shuffle or expensive stage and explain why it exists. Note variable warm cache and free compute constraints.",
    "question": "Why can pushing a right-table WHERE filter after a LEFT JOIN change the result?",
    "answer": "Rows with no match have null right-table values, so a WHERE predicate can remove them and effectively make the join inner.",
    "hint": "Prefer a predicate in ON when unmatched left rows must remain; validate using EXCEPT in both directions.",
    "criteria": "Capture plan/profile; optimize query; verify equivalent results; explain distributed trade-off",
    "resources": []
  },
  {
    "id": "commerce-14",
    "title": "Build the Tableau dashboard",
    "lesson": "data-visualization-storytelling-with-analytical-findings",
    "brief": "Stakeholders want a view they can use to choose what to investigate, not an assortment of disconnected charts.",
    "concept": "Dashboards need consistent metric logic, filter context and visual hierarchy. Tableau Public can consume CSV exports; a live connection is not required.",
    "example": "A KPI summary, monthly trend, category ranking and late-delivery breakdown can share a clear reporting period. Avoid averaging pre-aggregated rates without weighting.",
    "task": "Export manageable Gold outputs through Databricks query results (if a download cap applies use summarized output and verify counts). Connect Tableau Public to the CSV files; build executive KPIs, time trend, category/state breakdown, and a customer segment view. Design appropriate filters and tooltips; check that incompatible grains are not physically joined. Reconcile three filter selections against SQL. Save locally until reuse rights are confirmed.",
    "question": "Why must weighted rates be calculated as SUM(numerator)/SUM(denominator)?",
    "answer": "A simple average of group rates weights small and large groups equally and can give the wrong overall result.",
    "hint": "Use separate worksheets/data sources for incompatible grains; include date coverage and currency.",
    "criteria": "Export and validate Gold results; create dashboard; test filters and three SQL comparisons; document rights before publishing",
    "resources": [
      [
        "Tableau text-file connection",
        "https://help.tableau.com/current/pro/desktop/en-us/examples_text.htm"
      ]
    ]
  },
  {
    "id": "commerce-15",
    "title": "Rebuild key KPIs in Power BI",
    "lesson": "data-visualization-storytelling-with-analytical-findings",
    "brief": "A second team works in Power BI. Demonstrate that you can transfer the same business definitions across tools.",
    "concept": "Power BI models relationships and DAX measures; measures recalculate within filter context. Imported data is adequate for this practice.",
    "example": "Late Rate = DIVIDE(SUM(Orders[late_flag]), SUM(Orders[delivery_eligible_flag])) if the flags are mutually consistent.",
    "task": "Install free Power BI Desktop on Windows, import an order-level Gold CSV and optional date table, establish valid relationships, create DAX measures for eligible orders, merchandise value, average order value and late rate, and build one report page with trend and slicer. Compare results to Databricks and Tableau. Explain Import vs DirectQuery and why this project uses Import.",
    "question": "Why use a measure instead of a calculated column for a filter-responsive rate?",
    "answer": "A measure aggregates numerator and denominator after filters are applied; a row-level column doesn't dynamically calculate the overall rate.",
    "hint": "Do not use SUM of row-level percentages; use DIVIDE and documented denominator.",
    "criteria": "Create Power BI report; implement four measures; validate against SQL; explain data model and refresh mode",
    "resources": [
      [
        "Power BI Desktop getting started",
        "https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-getting-started"
      ]
    ]
  },
  {
    "id": "commerce-16",
    "title": "Handle changes, failures and recurring loads",
    "lesson": "sql-ctes",
    "brief": "Engineering sends a revised extract; one dashboard KPI no longer agrees with last week's published numbers.",
    "concept": "Idempotence means rerunning a load does not create extra records. Validation gates should prevent bad inputs from reaching Gold.",
    "example": "Delta MERGE can update or insert on a tested business key, but only after conflicting source rows are resolved. This is a simulated revision, not an original Olist feed.",
    "task": "Make a clearly labeled sandbox copy of a small source slice; simulate duplicate keys, a late correction and missing required fields. Stage corrections, test key uniqueness, implement a repeatable MERGE or full-refresh alternative, and rerun twice. Add checks for freshness, counts, schema drift and reconciliation, record expected failures and when to withhold publication. Keep original data untouched.",
    "question": "Why can a MERGE with duplicate matching source rows fail or yield an ambiguous update?",
    "answer": "There is no unique update to apply to the target. Resolve duplicates with a valid rule and test source uniqueness before merging.",
    "hint": "Create a separate test schema or table; never inject errors into the actual raw datasets.",
    "criteria": "Document incremental strategy; simulate and catch failure; prove rerun stability; write runbook",
    "resources": []
  },
  {
    "id": "commerce-17",
    "title": "Timed advanced SQL technical rehearsal",
    "lesson": "sql-query-grain-and-join-duplication",
    "brief": "You have a 30-minute engineering interview. Use your project to practice independent SQL and explanation.",
    "concept": "Good SQL interviews reward correct grain, assumptions, edge cases and clear reasoning—not clever syntax alone.",
    "example": "For top customers each month, first aggregate eligible orders per customer per month, then rank within month. Avoid joining raw payments.",
    "task": "Set a 30-minute timer. Without hints or AI, write SQL for: (1) compare monthly merchandise value and month-over-month change, (2) find the top three customers per state by eligible merchandise value with a tie policy, (3) find orders where item+freight totals differ from summed payments, and (4) identify a customer's second purchase and days since first. Say your grain and validation aloud. Afterward run and fix the queries, log mistakes and repeat without notes.",
    "question": "How would you explain a query to an engineer while you write it?",
    "answer": "State expected grain and eligibility, identify keys and cardinality, decompose steps, name edge cases and verify intermediate totals. Explain correctness before optimization.",
    "hint": "If time is short, finish one correct query at a time; explain partial progress instead of guessing.",
    "criteria": "Complete timed attempt; capture all four queries and validation; record mistakes and improved version; explain SQL dialect differences",
    "resources": []
  },
  {
    "id": "commerce-18",
    "title": "Deliver the project and defend the findings",
    "lesson": "data-visualization-storytelling-with-analytical-findings",
    "brief": "Present the work to a manager and an engineer. Make it clear what is actual evidence and what remains unknown.",
    "concept": "A case study tells the decision, data constraints, method, validated findings, recommendations and next actions. Technical documentation supports repeatability.",
    "example": "A defensible recommendation might identify a high-volume category with an unusually high late rate and recommend investigating particular seller regions, with uncertainty and caveats. Do not invent the result.",
    "task": "Write a one-page executive memo with your actual evidence. Create a README with source attribution, architecture diagram, SQL files, validation checks, reproduction instructions, dashboards/screenshots permitted by source rights, and limitations. Prepare a 2-minute overview and 5-minute technical walkthrough; rehearse questions about inconsistent KPIs, duplicate joins, missing data, performance, Databricks vs SQL Server and Tableau vs Power BI. Do not present this as Sony work.",
    "question": "How would you respond if a stakeholder asks you to calculate campaign ROI using this project?",
    "answer": "Clarify the metric, explain that transaction data alone lacks exposure/spend/attribution, request those sources at the proper grain, and propose a validated joining strategy.",
    "hint": "Use your actual findings and distinguish historical data, assumptions and simulated load failure.",
    "criteria": "Complete executive memo and reproducible README; confirm data reuse terms; defend metrics and validation; record remaining interview gaps",
    "resources": []
  }
];
const key=id=>'dio-assessment-commerce-training-v1-'+id, el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const disclosure=(label,text,id)=>{const wrap=el('div',undefined,'training-disclosure'),button=el('button',label,'btn'),body=el('div',undefined,'training-disclosure-body');button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',id);body.id=id;body.hidden=true;body.append(el('p',text));button.onclick=()=>{body.hidden=!body.hidden;button.setAttribute('aria-expanded',String(!body.hidden))};wrap.append(button,body);return wrap};
const read=id=>{try{return JSON.parse(DIOStore.getItem(key(id))||'{}')}catch{return {}}};
const save=(id,v)=>DIOStore.setItem(key(id),JSON.stringify(v));
document.addEventListener('DOMContentLoaded',async()=>{
 const root=document.getElementById('commerce-training'),dashboard=document.getElementById('commerce-next');if(!root&&!dashboard)return;
 try{await DIOStore.ready;const rows=PROJECT_ASSIGNMENTS;
 const next=()=>rows.findIndex(a=>!read(a.id).completed);
 if(dashboard){const i=next(),a=rows[i];dashboard.replaceChildren(el('p',rows.filter(x=>read(x.id).completed).length+' of '+rows.length+' assignments marked complete'));const link=el('a',a?'Continue: '+a.title:'Review completed assignments','action');link.href='commerce-analytics.html#'+(a?a.id:'commerce-analytics');dashboard.append(link);return}
 let index=rows.findIndex(a=>'#'+a.id===location.hash);if(index<0)index=Math.max(0,next());
 const picker=el('select');picker.setAttribute('aria-label','Choose assignment');const count=el('p'),progress=el('progress');progress.max=rows.length;progress.setAttribute('aria-label','Assignment completion');const selectorPanel=el('section',undefined,'panel training-picker-panel');selectorPanel.setAttribute('aria-labelledby','training-picker-heading');const heading=el('h3','Project assignments');heading.id='training-picker-heading';picker.id='commerce-assignment-picker';const pickerLabel=el('label','Select an assignment');pickerLabel.htmlFor=picker.id;selectorPanel.append(heading,count,progress,pickerLabel,picker);const content=el('article',undefined,'panel training-assignment');root.replaceChildren(selectorPanel,content);
 function render(){const a=rows[index],s=read(a.id);count.textContent=rows.filter(x=>read(x.id).completed).length+' of '+rows.length+' assignments marked complete (self-assessed, not graded)';progress.value=rows.filter(x=>read(x.id).completed).length;picker.replaceChildren(...rows.map((x,i)=>{const o=el('option',String(i+1).padStart(2,'0')+' · '+x.title+(read(x.id).completed?' ✓':''));o.value=String(i);return o}));picker.value=String(index);content.replaceChildren();
 const nav=()=>{const n=el('div',undefined,'training-nav');for(const [label,step] of [['← Previous',-1],['Next →',1]]){const b=el('button',label,'btn');b.type='button';b.disabled=index+step<0||index+step>=rows.length;b.onclick=()=>go(index+step);n.append(b)}return n};
 content.append(nav(),el('h3','Assignment '+String(index+1).padStart(2,'0')+' — '+a.title));
 for(const [h,field] of [['Incoming request','brief'],['Concept training','concept'],['Worked example','example'],['Your independent task','task']]){if(a.hideInstructionSections?.includes(field)||!a[field])continue;content.append(el('h4',h),el('p',a[field]))}
 const ref=el('a','Open related Academy lesson','btn training-academy-link');ref.href='curriculum.html?lesson='+encodeURIComponent(a.lesson)+'&from=academy';ref.target='_blank';ref.rel='noopener noreferrer';content.append(ref);if(a.resources?.length){const resources=el('div',undefined,'project-resource-links');for(const [label,url] of a.resources){const link=el('a',label,'project-resource-button');link.href=url;link.target='_blank';link.rel='noopener noreferrer';resources.append(link)}content.append(resources)}
 content.append(el('h4','Your answer / work log'));const notes=el('textarea');notes.rows=6;notes.value=s.notes||'';notes.setAttribute('aria-label','Assignment work log');notes.placeholder='Write your independent task answer here. Include decisions, code or file links, results and evidence as needed. Never include secrets.';content.append(notes);
 content.append(el('h4','Knowledge check'),el('p',a.question));const response=el('textarea');response.rows=3;response.value=s.response||'';response.setAttribute('aria-label','Your knowledge check response');response.placeholder='Answer in your own words before revealing the explanation.';content.append(response);const reveal=disclosure('Compare your answer',a.answer,'training-answer-'+a.id);content.append(reveal);if(a.extensionQuestion){content.append(el('h4','Additional practice — independent reasoning'),el('p',a.extensionQuestion));const more=disclosure('Compare your reasoning',a.extensionAnswer,'training-extension-'+a.id);content.append(more,el('p','Record your additional practice in your independent task answer / work log. Earlier completion records remain valid.'));}
 const hint=disclosure('Hint — open if stuck',a.hint,'training-hint-'+a.id);content.append(hint,el('h4','Before you mark this assignment complete'),el('p','Check each item once you have completed it. These are the deliverables and checks that show your work is ready.'));
 const criteria=a.criteria.split(';').map(x=>x.trim()).filter(Boolean),checks=[];for(const [i,t] of criteria.entries()){const l=el('label',undefined,'training-check'),c=el('input');c.type='checkbox';c.checked=!!s.checks?.[i];checks.push(c);l.append(c,document.createTextNode(' '+t.charAt(0).toUpperCase()+t.slice(1)));content.append(l)}
 const reviewed=el('input');reviewed.type='checkbox';reviewed.checked=!!s.reviewed;const lab=el('label',undefined,'training-check');lab.append(reviewed,document.createTextNode(' I independently attempted the task and reviewed my knowledge-check answer.'));content.append(lab);
 const message=el('p');message.setAttribute('role','status');const buttons=el('div',undefined,'training-nav');const store=(complete)=>{try{if(complete&&(!checks.every(c=>c.checked)||!response.value.trim()||!notes.value.trim()||!reviewed.checked)){message.textContent='Complete the checklist, knowledge check, work log and independent review confirmation first.';return false}save(a.id,{checks:checks.map(c=>c.checked),response:response.value,notes:notes.value,reviewed:reviewed.checked,completed:complete,updated:new Date().toISOString()});message.textContent='Saved · '+DIOStore.status;return true}catch(e){message.textContent='Save failed: '+e.message;return false}};
 const draft=el('button','Save progress','btn'),complete=el('button','Mark assignment complete','btn');draft.type=complete.type='button';draft.onclick=()=>{if(store(!!s.completed&&checks.every(c=>c.checked)&&reviewed.checked&&!!response.value.trim()&&!!notes.value.trim())){render();content.querySelector('[role=status]').textContent='Progress saved · '+DIOStore.status}};complete.onclick=()=>{if(store(true)){render();content.querySelector('[role=status]').textContent='Assignment marked complete · '+DIOStore.status}};buttons.append(draft,complete);content.append(buttons,message,nav());
 function go(i){if(i<0||i>=rows.length)return;const dirty=notes.value!==(s.notes||'')||response.value!==(s.response||'')||reviewed.checked!==!!s.reviewed||checks.some((c,j)=>c.checked!==!!s.checks?.[j]);if(dirty&&!store(!!s.completed&&checks.every(c=>c.checked)&&reviewed.checked&&!!response.value.trim()&&!!notes.value.trim()))return;index=i;history.replaceState(null,'','#'+rows[i].id);render();content.scrollIntoView({block:'start'})}
 picker.onchange=()=>go(Number(picker.value));
 }
 render();
 }catch(e){(root||dashboard).textContent='Unable to load guided training: '+e.message}
});
})();