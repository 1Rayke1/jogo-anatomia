// Chromium/Playwright externos, perfil temporário e banco isolado.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-filtros-'));
(async () => {
  const browser = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: true, viewport: { width: 375, height: 812 } });
  try {
    const p = browser.pages()[0] || await browser.newPage(), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(process.env.QUIZ_TEST_URL || 'http://127.0.0.1:5173');
    await p.getByRole('button', { name: 'Estudar', exact: true }).click();
    await p.getByRole('button', { name: 'Carregar banco local' }).click();
    await p.getByText('292 questão(ões) adicionada(s); 0 já existente(s).').waitFor({ timeout: 90000 });
    await p.getByLabel('Sistema anatômico').selectOption({ label: 'Sistema muscular' });
    await p.getByText(/Você tem 90 questões cadastradas/).waitFor();
    await p.getByLabel('Grupo ou região').selectOption({ label: 'Antebraço' });
    await p.getByText(/Você tem 13 questões cadastradas/).waitFor();
    await p.getByLabel('Apenas não estudadas').check();
    await p.getByRole('button', { name: 'Estudar todas', exact: true }).click();
    await p.getByText('QUESTÃO 1/13').waitFor();
    await p.locator('.study-option').first().click();
    await p.getByRole('button', { name: 'Confirmar resposta' }).click();
    await p.locator('.study-feedback').waitFor();
    await p.getByRole('button', { name: 'Início', exact: true }).click();
    await p.getByRole('button', { name: 'Questões', exact: true }).click();
    await p.getByLabel('Filtrar por documento').selectOption('visual-bank');
    await p.getByLabel('Filtrar por sistema').selectOption({ label: 'Sistema esquelético' });
    await p.getByLabel('Filtrar por tema').selectOption({ label: 'Crânio' });
    await p.getByText('21 questões', { exact: true }).waitFor();
    await p.getByText('Origem e revisão do material original').first().click();
    await p.getByText('Este registro descreve o material original e não valida alterações locais.').first().waitFor();
    await p.getByRole('button', { name: 'Estudar', exact: true }).click();
    await p.getByText('QUESTÃO 1/13').waitFor();
    assert(await p.locator('.study-feedback').isVisible());
    for (let i = 1; i < 13; i++) {
      await p.getByRole('button', { name: 'Próxima questão' }).click();
      await p.getByText(`QUESTÃO ${i + 1}/13`).waitFor();
      await p.locator('.study-option').first().click();
      await p.getByRole('button', { name: 'Confirmar resposta' }).click();
      await p.locator('.study-feedback').waitFor();
    }
    await p.getByRole('button', { name: 'Ver resultado' }).click();
    await p.getByText('Sessão concluída').waitFor();
    await p.getByRole('button', { name: 'Início', exact: true }).click();
    await p.getByRole('heading', { name: 'Histórico recente' }).waitFor();
    await p.getByText(/13 acertos/).first().waitFor();
    await p.getByRole('button', { name: 'Revisão', exact: true }).click();
    const reviewButton = p.getByRole('button', { name: 'Iniciar revisão' });
    await p.waitForFunction(() => { const button = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Iniciar revisão')); return button && !button.disabled; });
    assert(await reviewButton.isEnabled());
    await reviewButton.click();
    await p.getByText(/QUESTÃO 1\//).waitFor();
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    assert.deepEqual(errors, []);
    console.log('Filtros de sistema, grupo, banco e não estudadas; detalhes e retomada: OK');
  } finally { await browser.close(); fs.rmSync(profile, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exitCode = 1; });
