import { Brand } from "../brand"
import Image from "next/image"
import { isSignedIn } from "../session"

export default async function Layout({ children }: { children: React.ReactNode }) {
  const signedIn = await isSignedIn()
  return <main className="platform access">
    <aside>
      <Brand href={signedIn ? "/admin" : "/"} />
      <div className="pitch">
        <h2>Sua loja, <br/>em um <em>link.</em></h2>
        <p>Seu cliente escolhe os produtos sem cadastro e envia o pedido pelo WhatsApp.</p>
        <Image src="/vila.svg" alt="" width={540} height={350} priority />
      </div>
    </aside>
    <section>{children}</section>
  </main>
}
