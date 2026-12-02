import { login } from '../actions';
export default function Login({ searchParams }: { searchParams: { erro?: string } }) {
  return (<section className="mx-auto max-w-sm px-5 py-14"><h1 className="mb-4 text-3xl">Painel administrativo</h1>
    <form action={login} className="card grid gap-3"><input className="field" name="email" type="email" placeholder="E-mail" required autoComplete="username" />
      <input className="field" name="password" type="password" placeholder="Senha" required autoComplete="current-password" /><button className="btn justify-self-start">Entrar</button>
      {searchParams.erro && <p role="alert" className="text-sm text-red-700">{({ bloqueado: 'Muitas tentativas. Aguarde 15 minutos.', semtelefone: 'Seu usuário não tem telefone cadastrado. Fale com o administrador.', envio: 'Não foi possível enviar o código agora. Aguarde 30 segundos e tente de novo.' } as Record<string, string>)[searchParams.erro] ?? 'E-mail ou senha inválidos.'}</p>}</form><p className="mt-3 text-sm"><a className="underline" href="/admin/recuperar">Perdi acesso ao meu número</a></p></section>);
}
