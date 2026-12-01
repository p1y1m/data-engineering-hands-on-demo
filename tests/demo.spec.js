const { test, expect } = require('@playwright/test');

async function fresh(page, hash='#home'){
  await page.goto('/'+hash);
  await page.evaluate(() => { sessionStorage.clear(); });
  await page.goto('/'+hash);
}
async function next(page){await page.getByRole('button',{name:'Next step'}).click()}
async function useSample(page,name='Use sample'){await page.getByRole('button',{name}).click()}
async function changeInput(page,selector,value){const field=page.locator(selector);await field.fill(value);await field.press('Tab')}

test('landing page communicates the offer and exposes exactly three independent labs', async ({ page }) => {
  const external=[];
  page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:4173'))external.push(request.url())});
  await fresh(page);
  await expect(page.getByRole('heading',{name:/Learn Data Engineering/})).toBeVisible();
  await expect(page.locator('.demo-card')).toHaveCount(3);
  await expect(page.getByText('No cloud account')).toBeVisible();
  await expect(page.getByText(/independent educational simulation/i)).toBeVisible();
  await expect(page.getByText(/No account, analytics, tracking pixels/)).toBeVisible();
  expect(external).toEqual([]);
});

test('compute lab completes with reviewed settings and a running resource', async ({ page }) => {
  await fresh(page,'#lab/configure-compute');
  await page.locator('[data-target="nav-compute"]').click();
  await page.locator('[data-target="create-compute"]').click();
  await page.locator('[data-target="compute-type"]').selectOption('Classic all-purpose');
  await expect(page.locator('.tutor-step-nav')).toContainText('Step 3 of 9');
  await next(page);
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
  await useSample(page);
  await page.locator('[data-target="language"]').selectOption('SQL');
  await next(page);
  await page.locator('[data-target="attach-compute"]').selectOption('demo-compute');
  await next(page);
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
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),`${width} has no horizontal page overflow`).toBeTruthy();
  }
  await page.setViewportSize({width:390,height:844});await page.goto('/#lab/run-notebook');
  await expect(page.locator('#tutor')).toBeVisible();await expect(page.locator('[data-target="nav-workspace"]')).toBeVisible();
});
