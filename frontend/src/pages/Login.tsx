import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { CampoTexto } from "../components/CampoTexto.tsx";
import { PainelMarca } from "../components/PainelMarca.tsx";
import { validarEmail, validarSenha } from "../utils/validacoes.ts";
import { login, sessao } from "../services/api.ts";

type Campo = "email" | "senha";
type Erros = Partial<Record<Campo, string>>;

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const aviso = (location.state as { msg?: string } | null)?.msg;

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const [tocado, setTocado] = useState({ email: false, senha: false });
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  const formValido = !validarEmail(email) && !validarSenha(senha);

  function handleEmail(e: ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setEmail(v);
    setErros((prev) => ({ ...prev, email: validarEmail(v) }));
  }

  function handleSenha(e: ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setSenha(v);
    setErros((prev) => ({ ...prev, senha: validarSenha(v) }));
  }

  function marcar(campo: Campo) {
    setTocado((t) => ({ ...t, [campo]: true }));
    setErros((prev) => ({
      ...prev,
      [campo]: campo === "email" ? validarEmail(email) : validarSenha(senha),
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novos = { email: validarEmail(email), senha: validarSenha(senha) };
    setErros(novos);
    setTocado({ email: true, senha: true });
    if (novos.email || novos.senha) return;

    setErroGeral("");
    setEnviando(true);
    try {
      const { token } = await login(email.trim().toLowerCase(), senha);
      sessao.salvar(token);
      navigate("/usuarios", { replace: true });
    } catch (err) {
      setErroGeral((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina">
      <PainelMarca />
      <main className="conteudo">
        <form className="formulario" onSubmit={handleSubmit} noValidate>
          <h2>Entrar</h2>

          {aviso && <p className="aviso aviso-sucesso">{aviso}</p>}
          {erroGeral && (
            <p className="aviso aviso-erro" role="alert">
              {erroGeral}
            </p>
          )}

          <CampoTexto
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={handleEmail}
            onBlur={() => marcar("email")}
            erro={tocado.email ? erros.email : undefined}
          />

          <CampoTexto
            label="Senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={handleSenha}
            onBlur={() => marcar("senha")}
            erro={tocado.senha ? erros.senha : undefined}
          />

          <button className="botao" type="submit" disabled={!formValido || enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </button>

          <p className="rodape-form">
            Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
