import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { listarUsuarios, SessaoExpirada, sessao } from "../services/api.ts";
import type { Usuario } from "../services/api.ts";
import { mascaraCpf } from "../utils/validacoes.ts";

const dataBr = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export default function Usuarios() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const controle = new AbortController();

    listarUsuarios(controle.signal)
      .then(setUsuarios)
      .catch((e: Error) => {
        if (e.name === "AbortError") return;
        if (e instanceof SessaoExpirada) {
          navigate("/login", { replace: true, state: { msg: e.message } });
          return;
        }
        setErro(e.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) setCarregando(false);
      });

    return () => controle.abort();
  }, [navigate]);

  function sair() {
    sessao.sair();
    navigate("/login", { replace: true });
  }

  return (
    <main className="pagina-lista">
      <header className="topo-lista">
        <h1>Usuários</h1>
        <button className="botao botao-secundario" onClick={sair}>
          Sair
        </button>
      </header>

      {carregando && <p>Carregando…</p>}
      {erro && (
        <p className="aviso aviso-erro" role="alert">
          {erro}
        </p>
      )}

      {!carregando && !erro && usuarios.length === 0 && <p>Nenhum usuário cadastrado.</p>}

      {usuarios.length > 0 && (
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>CPF</th>
                <th>Cadastrado em</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.nome}</td>
                  <td>{u.email}</td>
                  <td>{mascaraCpf(u.cpf)}</td>
                  <td>{dataBr.format(new Date(u.criadoEm))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
