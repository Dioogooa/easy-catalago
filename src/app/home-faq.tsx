import { ArrowRight, Minus, Plus } from 'lucide-react'
import Link from 'next/link'

const questions = [
  {
    question: 'Quando começa meu teste?',
    answer: 'Os 30 dias grátis começam quando você publica a vitrine pela primeira vez. Você pode preparar a loja em rascunho antes de publicar.',
  },
  {
    question: 'Meu cliente precisa criar conta?',
    answer: 'Seu cliente abre o link, escolhe os produtos e revisa o pedido sem cadastro. Você cria a conta para administrar a loja.',
  },
  {
    question: 'Posso cadastrar um produto sem preço?',
    answer: 'Sim. Basta uma foto para cadastrar o produto. Se você deixar o preço em branco, o cliente pode consultar o valor ao falar com você.',
  },
  {
    question: 'Como recebo o pedido e combino o pagamento?',
    answer: 'O cliente revisa o pedido na vitrine e confirma o envio no WhatsApp. Você recebe a mensagem no número que configurou e combina o pagamento e a confirmação da venda na conversa.',
  },
  {
    question: 'O que acontece quando o teste termina?',
    answer: 'Se a assinatura ainda não estiver confirmada, a vitrine fica indisponível. Seus produtos, configurações e endereço ficam guardados para você reativar a loja.',
  },
] as const

export function HomeFaq({ signedIn, supportUrl }: { signedIn: boolean; supportUrl: string | null }) {
  return <section id="duvidas" className="home-section" aria-labelledby="home-faq-title">
    <div className="home-width home-faq">
      <div className="home-faq-intro">
        <h2 id="home-faq-title" tabIndex={-1}>Perguntas frequentes</h2>
        {supportUrl && <p>Mais alguma dúvida? <a href={supportUrl} aria-label="Fale conosco pelo WhatsApp">Fale conosco</a>.</p>}
      </div>
      <div className="home-faq-questions">
        {questions.map(({question, answer})=><details key={question}>
          <summary>
            {question}
            <span className="home-faq-icon" aria-hidden="true"><Plus size={17}/><Minus size={17}/></span>
          </summary>
          <p>{answer}</p>
        </details>)}
      </div>
    </div>
    <div className="home-width home-closing">
      <div>
        <h3>Coloque sua loja no ar.</h3>
        <p>Prepare sua vitrine em rascunho e publique quando estiver pronta.</p>
      </div>
      <Link className="home-button home-button-dark" href={signedIn ? '/admin' : '/cadastro'}>
        {signedIn ? 'Minha loja' : 'Criar minha loja'} <ArrowRight size={17} aria-hidden="true"/>
      </Link>
    </div>
  </section>
}
