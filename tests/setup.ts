// Setup global para testes
// Variáveis de ambiente para ambiente de teste isolado
Object.assign(process.env, {
  NODE_ENV: 'test',
  PROFILE_KEY: 'ab'.repeat(32),
  DATABASE_URL:
    process.env.TEST_DATABASE_URL ||
    'postgresql://easycatalago:easycatalago@localhost:5436/easycatalago_test',
})


if (!new URL(process.env.DATABASE_URL!).pathname.endsWith('_test')) {
  throw new Error('Use um banco isolado com sufixo _test')
}
