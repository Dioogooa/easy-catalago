import { redirect } from "next/navigation"
import { isSignedIn } from "../../session"
import AccessForm from "../form"
export const metadata = { title: "Entrar" }
export default async function Login() {
  if (await isSignedIn()) redirect('/admin')
  return <AccessForm />
}
