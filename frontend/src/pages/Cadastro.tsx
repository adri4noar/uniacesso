import { useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { CampoTexto } from "../components/CampoTexto.tsx";
import { PainelMarca } from "../components/PainelMarca.tsx";
import {
  mascaraCpf,
  somenteDigitos,
  validarCpf,
  validarEmail,
  validarNome,
  validarSenhaForte,
} from "../utils/validacoes.ts";
import { cadastrar } from "../services/api.ts";

type Campo = "nome" | "email" | "senha" | "cpf";
type Erros = Partial<Record<Campo, string>>;

const vazio = { nome: "", email: "", senha: "", cpf: "" };
const nenhumTocado = { nome: false, email: false, senha: false, cpf: false };

const regras: Record<Campo, (v: string) => string> = {
  nome: validarNome,
  email: validarEmail,
  senha: validarSenhaForte,
  cpf: validarCpf,
};

function validarTudo(form: typeof vazio): Erros {
  return {
    nome: regras.nome(form.nome),
    email: regras.email(form.email),
    senha: regras.senha(form.senha),
    cpf: regras.cpf(form.cpf),
  };
}

export default function Cadastro() {
  const navigate = useNavigate();

  const [form, setForm] = useState(vazio);
  const [erros, setErros] = useState<Erros>({});
  const [tocado, setTocado] = useState(nenhumTocado);
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  const formValido = Object.values(validarTudo(form)).every((msg) => !msg);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const name = e.target.name as Campo;
    const value = name === "cpf" ? mascaraCpf(e.target.value) : e.target.value;
    setForm((f) => ({ ...f, [name]: value }));
    setErros((er) => ({ ...er, [name]: regras[name](value) }));
  }

  function handleBlur(e: FocusEvent<HTMLInputElement>) {
    const name = e.target.name as Campo;
    setTocado((t) => ({ ...t, [name]: true }));
    setErros((er) => ({ ...er, [name]: regras[name](form[name]) }));
  }

  function erroDe(campo: Campo) {
    return tocado[campo] ? erros[campo] : undefined;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novos = validarTudo(form);
    setErros(novos);
    setTocado({ nome: true, email: true, senha: true, cpf: true });
    if (Object.values(novos).some(Boolean)) return;

    setErroGeral("");
    setEnviando(true);
    try {
      await cadastrar({
        nome: form.nome.trim(),
        email: form.email.trim().toLowerCase(),
        senha: form.senha,
        cpf: somenteDigitos(form.cpf),
      });
      navigate("/login", { state: { msg: "Cadastro realizado! Agora é só entrar." } });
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
          <h2>Criar conta</h2>

          {erroGeral && (
            <p className="aviso aviso-erro" role="alert">
              {erroGeral}
            </p>
          )}

          <CampoTexto
            label="Nome completo"
            name="nome"
            autoComplete="name"
            autoFocus
            value={form.nome}
            onChange={handleChange}
            onBlur={handleBlur}
            erro={erroDe("nome")}
          />

          <CampoTexto
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            onBlur={handleBlur}
            erro={erroDe("email")}
          />

          <CampoTexto
            label="CPF"
            name="cpf"
            inputMode="numeric"
            value={form.cpf}
            onChange={handleChange}
            onBlur={handleBlur}
            erro={erroDe("cpf")}
          />

          <CampoTexto
            label="Senha"
            name="senha"
            type="password"
            autoComplete="new-password"
            value={form.senha}
            onChange={handleChange}
            onBlur={handleBlur}
            erro={erroDe("senha")}
          />

          <button className="botao" type="submit" disabled={!formValido || enviando}>
            {enviando ? "Cadastrando…" : "Cadastrar"}
          </button>

          <p className="rodape-form">
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
