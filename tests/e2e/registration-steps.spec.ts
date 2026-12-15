import { expect, test, type Page } from '@playwright/test'

async function fillAccess(page: Page) {
  await page.getByLabel('Nome da loja').fill('Ateliê Aurora')
  await page.getByLabel('Seu nome completo').fill('Maria Aurora')
  await page.getByLabel('E-mail').fill('maria@example.test')
  await page.getByLabel('Senha', { exact: true }).fill('LojaValida!42')
  await page.getByLabel('Confirmar senha').fill('OutraSenha!42')
}

async function trackFieldAnimations(page: Page) {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      if (Array.isArray(frames) && frames[0]?.transform?.toString().startsWith('translateX(')) {
        const { dataset } = document.documentElement
        dataset.registrationAnimations = [dataset.registrationAnimations, frames[0].transform]
          .filter(Boolean).join(' ')
      }
      return animate.call(this, frames, options)
    }
  })
}

test('avança e volta pelo teclado, preservando os dados das duas etapas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await trackFieldAnimations(page)
  await page.goto('/cadastro')

  const animations = page.locator('html')
  const confirmation = page.getByLabel('Confirmar senha')
  await expect(page.getByText(/Etapa 1 de 2/)).toBeVisible()
  await expect(animations).not.toHaveAttribute('data-registration-animations', /./)
  await fillAccess(page)
  await confirmation.press('Enter')
  await expect(page.getByText('As senhas não coincidem')).toBeVisible()
  await expect(confirmation).toBeFocused()
  await expect(animations).not.toHaveAttribute('data-registration-animations', /./)

  await confirmation.fill('LojaValida!42')
  await confirmation.press('Enter')
  await expect(page.getByText(/Etapa 2 de 2/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Dados privados' })).toBeFocused()
  await expect(animations).toHaveAttribute('data-registration-animations', 'translateX(6px)')

  const cpf = page.getByLabel('CPF')
  await page.keyboard.press('Tab')
  await expect(cpf).toBeFocused()
  await cpf.fill('123.456.789-00')
  await page.getByRole('button', { name: /Voltar à loja e acesso/ }).press('Enter')
  await expect(page.getByText(/Etapa 1 de 2/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Crie sua loja' })).toBeFocused()
  await expect(confirmation).toHaveValue('LojaValida!42')
  await expect(page.getByLabel('Nome da loja')).toHaveValue('Ateliê Aurora')
  await expect(animations).toHaveAttribute('data-registration-animations', 'translateX(6px) translateX(-6px)')

  await confirmation.press('Enter')
  await expect(cpf).toHaveValue('123.456.789-00')
  await expect(animations).toHaveAttribute('data-registration-animations', 'translateX(6px) translateX(-6px) translateX(6px)')

  await page.getByLabel('CEP').fill('01001-000')
  await page.getByLabel('Logradouro').fill('Rua Teste')
  await page.getByLabel('Sem número').check()
  await page.getByLabel('Bairro').fill('Centro')
  await page.getByLabel('Cidade').fill('São Paulo')
  await page.getByLabel('UF').selectOption('SP')
  await page.getByRole('button', { name: 'Criar minha loja' }).press('Enter')
  const cpfError = page.getByText('Confira os dígitos do CPF.')
  await expect(cpfError).toBeVisible()
  await page.getByRole('button', { name: /Voltar à loja e acesso/ }).press('Enter')
  await expect(cpfError).toBeHidden()
  await confirmation.press('Enter')
  await expect(cpfError).toBeVisible()
  await expect(cpf).toHaveAttribute('aria-invalid', 'true')
  await cpf.fill('529.982.247-25')
  await expect(cpfError).toBeHidden()
})

test('respeita movimento reduzido e não repete a entrada ao trocar a preferência', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await trackFieldAnimations(page)
  await page.goto('/cadastro')
  await fillAccess(page)

  const confirmation = page.getByLabel('Confirmar senha')
  await confirmation.fill('LojaValida!42')
  await confirmation.press('Enter')
  await expect(page.getByRole('heading', { name: 'Dados privados' })).toBeFocused()
  await expect(page.locator('html')).not.toHaveAttribute('data-registration-animations', /./)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('html')).not.toHaveAttribute('data-registration-animations', /./)

  await page.getByRole('button', { name: /Voltar à loja e acesso/ }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Crie sua loja' })).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('data-registration-animations', 'translateX(-6px)')
})
