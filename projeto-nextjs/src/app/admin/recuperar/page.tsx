import Box from '../box';
import { requestRecovery } from '../actions';
export default function Rec() {
  return (<Box title="Recuperar acesso"><p className="text-sm text-mute">Perdeu o número de telefone? Informe seu e-mail cadastrado para receber um código de recuperação.</p>
    <form action={requestRecovery} className="grid gap-3"><input className="field" name="email" type="email" placeholder="E-mail" required /><button className="btn justify-self-start">Enviar código</button></form></Box>);
}
