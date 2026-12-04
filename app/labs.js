import { NOTEBOOK_SQL, TRANSFORM_SQL } from './data.js';

const step=(id,target,action,instruction,why,{pace='auto',sample=null,screen=null,recipe=null}={})=>({id,target,action,instruction,why,pace,sample,screen,recipe});

export const LABS=Object.freeze([
  {
    id:'configure-compute',technology:'Azure Databricks',title:'Configure Databricks Compute',duration:'3–5 min',difficulty:'Beginner',skill:'Compute configuration',
    description:'Configure processing resources, runtime settings, auto-termination, and a cost-aware simulated compute resource.',
    objective:'Understand how to configure processing resources for a Databricks workload.',
    completion:'You configured Databricks compute, selected a runtime, and applied an idle-cost control.',
    skills:['Compute types','Runtime selection','Auto-termination','Cost awareness'],
    steps:[
      step('compute-01','nav-compute','navigation','Open Compute.','Compute is where data engineers create and manage processing resources.',{screen:'home'}),
      step('compute-02','create-compute','button','Create compute.','A named compute resource supplies the processing environment for notebook workloads.',{screen:'compute'}),
      step('compute-03','compute-type','select','Select Classic all-purpose compute.','All-purpose compute supports interactive development and can be shared by multiple notebooks.',{pace:'manual',sample:'Classic all-purpose',screen:'compute-form'}),
      step('compute-04','compute-name','input','Click Use sample to name the resource demo-compute.','A clear resource name helps teams identify purpose, ownership, and cost.',{sample:'demo-compute',screen:'compute-form'}),
      step('compute-05','runtime','select','Select Databricks Runtime 17.3 LTS.','Long-term support runtimes provide a stable compatibility baseline for production-oriented work.',{pace:'manual',sample:'17.3 LTS',screen:'compute-form'}),
      step('compute-06','auto-termination','select','Set auto-termination to 20 minutes.','Auto-termination stops idle compute to reduce unnecessary cloud costs.',{pace:'manual',sample:'20 minutes',screen:'compute-form'}),
      step('compute-07','cost-estimate','inspect','Review the estimated hourly cost.','Cost estimates help engineers balance performance needs against expected consumption.',{pace:'manual',screen:'compute-form'}),
      step('compute-08','create-resource','button','Create the simulated compute resource.','Creation applies the reviewed settings to a persistent resource in this browser session.',{screen:'compute-form'}),
      step('compute-09','compute-status','inspect','Confirm demo-compute is Running.','The Running state confirms that the resource is ready to accept notebook workloads.',{pace:'manual',screen:'compute-status'}),
    ],
  },
  {
    id:'run-notebook',technology:'Azure Databricks',title:'Create and Run a Databricks Notebook',duration:'4–7 min',difficulty:'Beginner',skill:'Notebook analytics',
    description:'Create a notebook, inspect SQL, execute controlled transformations, and validate results from synthetic orders.',
    objective:'Understand how data engineers use notebooks to query and transform data.',
    completion:'You attached compute, executed two controlled SQL analyses, and verified results derived from eight synthetic orders.',
    skills:['Notebook workflow','SQL inspection','Controlled execution','Result validation'],
    steps:[
      step('notebook-01','nav-workspace','navigation','Open Workspace.','Workspace organizes notebooks and other collaborative data-engineering assets.',{screen:'home'}),
      step('notebook-02','create-notebook','button','Create a notebook.','Notebooks combine executable code, results, and explanatory context in one workspace.',{screen:'workspace'}),
      step('notebook-03','notebook-name','input','Click Use sample to enter the notebook name.','Descriptive notebook names make analytical intent clear to collaborators.',{sample:'sales_analysis',screen:'notebook'}),
      step('notebook-04','language','select','Select SQL as the default language.','The default language determines how unmarked notebook cells are interpreted.',{pace:'manual',sample:'SQL',screen:'notebook'}),
      step('notebook-05','attach-compute','select','Attach demo-compute.','Attached compute provides the processing context needed to execute notebook cells.',{pace:'manual',sample:'demo-compute',screen:'notebook'}),
      step('notebook-06','code-editor','code','Click Insert sample SQL to add the sales-by-category query.','Inspecting SQL before execution helps verify data sources, grouping logic, and expected output.',{pace:'manual',sample:NOTEBOOK_SQL,screen:'notebook'}),
      step('notebook-07','run-cell','execute','Run the category analysis.','Execution applies the reviewed aggregation to the bundled synthetic orders.',{screen:'notebook',recipe:'sales-by-category'}),
      step('notebook-08','result-panel','inspect','Inspect the sales totals by product category.','Results should be checked for plausible categories, ordering, and totals before reuse.',{pace:'manual',screen:'notebook'}),
      step('notebook-09','code-editor','code','Click Insert sample SQL to add the customer transformation.','This transformation changes analytical grain from product category to customer.',{pace:'manual',sample:TRANSFORM_SQL,screen:'notebook'}),
      step('notebook-10','run-cell','execute','Run the customer transformation.','The controlled operation groups the same source records by customer.',{screen:'notebook',recipe:'sales-by-customer'}),
      step('notebook-11','result-panel','inspect','Review order counts and total sales by customer.','Comparing counts and totals confirms that every source order contributes to the summary.',{pace:'manual',screen:'notebook'}),
    ],
  },
  {
    id:'build-adf-pipeline',technology:'Azure Data Factory',title:'Build an Azure Data Factory Copy Pipeline',duration:'5–8 min',difficulty:'Beginner',skill:'Pipeline orchestration',
    description:'Build, debug, publish, run, and monitor a realistic Copy Data pipeline using preconfigured resources.',
    objective:'Understand how to configure and execute a basic data movement pipeline.',
    completion:'You configured and monitored a Copy Data pipeline that transferred all eight synthetic order records.',
    skills:['ADF authoring','Copy Data','Debugging','Publishing','Monitoring'],
    steps:[
      step('adf-01','open-studio','button','Open ADF Studio.','ADF Studio provides authoring, monitoring, and management tools for data integration.',{screen:'adf-welcome'}),
      step('adf-02','adf-author','navigation','Open Author.','Author contains the pipelines, datasets, and data flows used by a factory.',{screen:'adf-home'}),
      step('adf-03','create-pipeline','button','Create a pipeline.','A pipeline coordinates data movement and processing activities as one workflow.',{screen:'adf-author'}),
      step('adf-04','pipeline-name','input','Click Use sample to name the pipeline pl_copy_orders.','Consistent names make pipelines easier to find, operate, and troubleshoot.',{sample:'pl_copy_orders',screen:'adf-pipeline'}),
      step('adf-05','copy-activity','button','Add a Copy Data activity.','Copy Data moves records between supported source and destination systems.',{screen:'adf-pipeline'}),
      step('adf-06','source-dataset','select','Select ds_orders_csv as the source.','A dataset describes the structure and location consumed by an activity.',{pace:'manual',sample:'ds_orders_csv',screen:'adf-pipeline'}),
      step('adf-07','sink-dataset','select','Select ds_orders_parquet as the destination.','The destination dataset defines where and how copied records are written.',{pace:'manual',sample:'ds_orders_parquet',screen:'adf-pipeline'}),
      step('adf-08','connection-summary','inspect','Review the linked service and dataset configuration.','Linked services provide connection details while datasets describe specific data locations.',{pace:'manual',screen:'adf-pipeline'}),
      step('adf-09','debug-pipeline','execute','Debug the pipeline.','Debug runs validate current authoring changes before they are published.',{screen:'adf-pipeline',recipe:'copy-orders'}),
      step('adf-10','debug-result','inspect','Verify that eight records were copied.','Matching read and write counts identifies complete movement without dropped records.',{pace:'manual',screen:'adf-pipeline'}),
      step('adf-11','publish-all','button','Publish the pipeline.','Publishing promotes reviewed authoring changes into the factory service model.',{screen:'adf-pipeline'}),
      step('adf-12','trigger-run','execute','Run the published pipeline.','A triggered run executes the published workflow using its configured datasets.',{screen:'adf-pipeline',recipe:'copy-orders'}),
      step('adf-13','adf-monitor','navigation','Open Monitor.','Monitor centralizes pipeline status, duration, activity output, and troubleshooting details.',{screen:'adf-pipeline'}),
      step('adf-14','monitor-result','inspect','Confirm Succeeded and eight transferred records.','Monitoring verifies operational outcome after the pipeline leaves the authoring canvas.',{pace:'manual',screen:'adf-monitor'}),
    ],
  },
]);

export const getLab=id=>LABS.find(lab=>lab.id===id);
