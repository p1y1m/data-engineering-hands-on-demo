const { test, expect } = require('@playwright/test');

async function fresh(page, hash='#home'){
  await page.goto('/'+hash);
  await page.evaluate(() => { sessionStorage.clear(); });
  await page.goto('/'+hash);
}
async function next(page){await page.getByRole('button',{name:'Next step'}).click()}
async function useSample(page,name='Use sample'){await page.getByRole('button',{name}).click()}
async function changeInput(page,selector,value){const field=page.locator(selector);await field.fill(value);await field.press('Tab')}

test('landing page communicates the complete offer and exposes three free demos', async ({ page }) => {
  const external=[];
  page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:4173'))external.push(request.url())});
  await fresh(page);
  await expect(page.getByRole('heading',{name:/Learn Data Engineering/})).toBeVisible();
  await expect(page.locator('.demo-card')).toHaveCount(3);
  await expect(page.locator('.demo-card .free-demo-label')).toHaveCount(3);
  await expect(page.getByText('No cloud account required')).toBeVisible();
  await expect(page.getByText('399',{exact:true})).toBeVisible();
  await expect(page.getByText(/independent educational simulation/i)).toBeVisible();
  await expect(page.getByText(/No account, analytics, tracking pixels/)).toBeVisible();
  expect(external).toEqual([]);
});

test('public catalog has 36 metadata-only entries, filters correctly, and locks 33 labs', async ({ page }) => {
  await fresh(page,'#curriculum');
  await expect(page.locator('.curriculum-card')).toHaveCount(36);
  await expect(page.locator('.curriculum-card.available')).toHaveCount(3);
  await expect(page.locator('.curriculum-card.locked')).toHaveCount(33);
  await expect(page.locator('[data-track="databricks"] .curriculum-card')).toHaveCount(23);
  await expect(page.locator('[data-track="datafactory"] .curriculum-card')).toHaveCount(10);
  await expect(page.locator('[data-track="integrated"] .curriculum-card')).toHaveCount(3);
  await expect(page.getByText('Azure Databricks — Complete Environment Setup from Scratch')).toBeVisible();
  await expect(page.getByText('Azure Data Factory — Complete Environment Setup from Scratch')).toBeVisible();

  await page.getByRole('button',{name:'Free Demos'}).click();
  await expect(page.locator('.curriculum-card')).toHaveCount(3);
  await page.getByRole('button',{name:'Databricks',exact:true}).click();
  await expect(page.locator('.curriculum-card')).toHaveCount(23);
  await page.getByRole('button',{name:'Data Factory',exact:true}).click();
  await expect(page.locator('.curriculum-card')).toHaveCount(10);
  await page.getByRole('button',{name:'Integrated Workflows'}).click();
  await expect(page.locator('.curriculum-card')).toHaveCount(3);
  await page.getByRole('button',{name:'All Labs'}).click();

  await page.locator('[data-locked-lab]').first().click();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toContainText('This lab is part of the complete 36-lab training curriculum.');
  await expect(dialog).toContainText('If you found this learning experience useful, feel free to share your thoughts on LinkedIn.');
  await expect(dialog.getByRole('link',{name:'Explore free demos'})).toBeVisible();
  await page.getByRole('button',{name:'Close lab details'}).click();
  await expect(dialog).toHaveCount(0);

  const audit=await page.evaluate(async()=>{
    const [{PUBLIC_CATALOG},{LABS}]=await Promise.all([import('./app/catalog.js'),import('./app/labs.js')]);
    const allowed=['id','track','module','title','objective','minutes','difficulty','skills','demoId'];
    return {catalog:PUBLIC_CATALOG.length,demos:LABS.length,locked:PUBLIC_CATALOG.filter(x=>!x.demoId).length,extra:PUBLIC_CATALOG.flatMap(x=>Object.keys(x).filter(key=>!allowed.includes(key)))};
  });
  expect(audit).toEqual({catalog:36,demos:3,locked:33,extra:[]});
});

test('Show me where is the only trigger for target highlighting and advancing clears it', async ({ page }) => {
  await fresh(page,'#lab/configure-compute');
  await expect(page.locator('.target-highlight')).toHaveCount(0);
  await page.getByRole('button',{name:'Show me where'}).click();
  await expect(page.locator('[data-target="nav-compute"]')).toHaveClass(/target-highlight/);
  await page.locator('[data-target="nav-compute"]').click();
  await expect(page.locator('.target-highlight')).toHaveCount(0);
  await expect(page.locator('.tutor-step-nav')).toContainText('Step 2 of 9');
});

test('compute lab completes with reviewed settings and a running resource', async ({ page }) => {
  await fresh(page,'#lab/configure-compute');
  await page.locator('[data-target="nav-compute"]').click();
  await page.locator('[data-target="create-compute"]').click();
  await page.locator('[data-target="compute-type"]').selectOption('Classic all-purpose');
  await expect(page.locator('.tutor-step-nav')).toContainText('Step 3 of 9');
  await next(page);
  await expect(page.locator('.tutor-body')).toContainText('Click Use sample to name the resource demo-compute.');
  await useSample(page);
  await page.locator('[data-target="runtime"]').selectOption('17.3 LTS');
  await next(page);
  await page.locator('[data-target="auto-termination"]').selectOption('20 minutes');
  await next(page);
  await page.locator('[data-target="cost-estimate"]').click();
  await next(page);
  await page.locator('[data-target="create-resource"]').click();
  await expect(page.getByText('demo-compute').first()).toBeVisible();
  await page.locator('[data-target="compute-status"]').click();
  await next(page);
  await expect(page.getByText('Lab completed')).toBeVisible();
  await expect(page.getByText(/idle-cost control/)).toBeVisible();
});

test('notebook code waits for explicit advancement and results match synthetic data', async ({ page }) => {
  await fresh(page,'#lab/run-notebook');
  await page.locator('[data-target="nav-workspace"]').click();
  await page.locator('[data-target="create-notebook"]').click();
  await expect(page.locator('.tutor-body')).toContainText('Click Use sample to enter the notebook name.');
  await useSample(page);
  await page.locator('[data-target="language"]').selectOption('SQL');
  await next(page);
  await page.locator('[data-target="attach-compute"]').selectOption('demo-compute');
  await next(page);
  await expect(page.locator('.tutor-body')).toContainText('Click Insert sample SQL to add the sales-by-category query.');
  await useSample(page,'Insert sample SQL');
  await expect(page.locator('.tutor-step-nav')).toContainText('Step 6 of 11');
  await expect(page.getByLabel('SQL code editor')).toHaveValue(/SUM\(amount\)/);
  await page.getByRole('button',{name:'Why am I doing this?'}).click();
  await expect(page.locator('.why-panel')).toContainText('verify data sources');
  await page.getByRole('button',{name:'Previous step'}).click();
  await expect(page.locator('.tutor-body')).toContainText('Attach demo-compute');
  await expect(page.getByLabel('Attached compute')).toBeDisabled();
  await next(page);
  await expect(page.locator('.tutor-body')).toContainText('sales-by-category');
  await next(page);
  await page.locator('[data-target="run-cell"]').first().click();
  await expect(page.locator('.result-panel')).toContainText('Bikes');
  await expect(page.locator('.result-panel')).toContainText('2890.00');
  await next(page);
  await expect(page.locator('.tutor-body')).toContainText('Click Insert sample SQL to add the customer transformation.');
  await useSample(page,'Insert sample SQL');
  await next(page);
  await page.locator('[data-target="run-cell"]').first().click();
  await expect(page.locator('.result-panel')).toContainText('Northwind Bikes');
  await expect(page.locator('.result-panel')).toContainText('1759.75');
  await next(page);
  await expect(page.getByText('Lab completed')).toBeVisible();
});

test('ADF pipeline copies all bundled records and reaches Monitor', async ({ page }) => {
  await fresh(page,'#lab/build-adf-pipeline');
  await page.locator('[data-target="open-studio"]').click();
  await page.locator('[data-target="adf-author"]').click();
  await page.locator('[data-target="create-pipeline"]').click();
  await expect(page.locator('.tutor-body')).toContainText('Click Use sample to name the pipeline pl_copy_orders.');
  await useSample(page);
  await page.locator('[data-target="copy-activity"]').click();
  await page.locator('[data-target="source-dataset"]').selectOption('ds_orders_csv');
  await next(page);
  await page.locator('[data-target="sink-dataset"]').selectOption('ds_orders_parquet');
  await next(page);
  await page.locator('[data-target="connection-summary"]').click();
  await next(page);
  await page.locator('[data-target="debug-pipeline"]').click();
  await expect(page.locator('.result-panel')).toContainText('rows written');
  await expect(page.locator('.result-panel')).toContainText('8');
  await page.locator('[data-target="debug-result"]').click();
  await next(page);
  await page.locator('[data-target="publish-all"]').click();
  await page.locator('[data-target="trigger-run"]').click();
  await page.locator('[data-target="adf-monitor"]').click();
  await expect(page.locator('[data-target="monitor-result"]')).toContainText('Succeeded');
  await expect(page.locator('[data-target="monitor-result"]')).toContainText('8');
  await page.locator('[data-target="monitor-result"]').click();
  await next(page);
  await expect(page.getByText('Lab completed')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Share your experience'})).toBeVisible();
  await expect(page.getByText('If you found this learning experience useful, feel free to share your thoughts on LinkedIn.')).toBeVisible();
  await expect(page.getByText('This short simulation is a practice experience, not a professional qualification or official certification.')).toBeVisible();
  await expect(page.locator('.feedback-box .feedback-link')).toHaveCount(0);
});

test('draggable tutor persists in-session, supports keyboard movement, clamps, and resets', async ({ page }) => {
  await fresh(page,'#lab/configure-compute');
  const tutor=page.locator('#tutor'),head=page.locator('.tutor-head');
  const start=await tutor.boundingBox(),handle=await head.boundingBox();
  await page.mouse.move(handle.x+90,handle.y+18);await page.mouse.down();await page.mouse.move(180,170,{steps:8});await page.mouse.up();
  const dragged=await tutor.boundingBox();
  expect(Math.abs(dragged.x-start.x)+Math.abs(dragged.y-start.y)).toBeGreaterThan(30);
  await head.focus();await page.keyboard.down('Alt');await page.keyboard.press('ArrowRight');await page.keyboard.up('Alt');
  const keyboardMoved=await tutor.boundingBox();expect(keyboardMoved.x).toBeGreaterThan(dragged.x+10);
  await page.locator('[data-target="nav-compute"]').click();
  const afterAdvance=await tutor.boundingBox();expect(Math.abs(afterAdvance.x-keyboardMoved.x)).toBeLessThan(2);
  await page.reload();
  const afterReload=await tutor.boundingBox();expect(Math.abs(afterReload.x-keyboardMoved.x)).toBeLessThan(2);
  for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[1280,720],[768,1024],[390,844]]){
    await page.setViewportSize({width,height});const box=await tutor.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(7);expect(box.y).toBeGreaterThanOrEqual(7);
    expect(box.x+box.width).toBeLessThanOrEqual(width-7);expect(box.y+box.height).toBeLessThanOrEqual(height-7);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBeTruthy();
  }
  await head.dblclick();
  await expect.poll(()=>page.evaluate(()=>sessionStorage.getItem('de-academy-tutor-position'))).toBeNull();
});

test('landing and essential workflows remain usable at target responsive sizes', async ({ page }) => {
  for(const [width,height] of [[1920,1080],[1440,900],[1366,768],[1280,720],[768,1024],[390,844]]){
    await page.setViewportSize({width,height});await page.goto('/#home');
    await expect(page.getByRole('heading',{name:/Learn Data Engineering/})).toBeVisible();
    await expect(page.locator('.curriculum-card')).toHaveCount(36);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),`${width} has no horizontal page overflow`).toBeTruthy();
  }
  await page.setViewportSize({width:390,height:844});await page.goto('/#curriculum');
  await page.getByRole('button',{name:'Integrated Workflows'}).click();
  await expect(page.locator('.curriculum-card')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBeTruthy();
  await page.setViewportSize({width:390,height:844});await page.goto('/#lab/run-notebook');
  await expect(page.locator('#tutor')).toBeVisible();await expect(page.locator('[data-target="nav-workspace"]')).toBeVisible();
});
