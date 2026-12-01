const API = import.meta.env.VITE_API_URL;

export interface NovoUsuario {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  criadoEm: string;
}

export class SessaoExpirada extends Error {
  constructor() {
    super("Sua sessão expirou. Entre novamente.");
    this.name = "SessaoExpirada";
  }
}

export const sessao = {
  token: () => localStorage.getItem("token"),
  salvar: (token: string) => localStorage.setItem("token", token),
  sair: () => localStorage.removeItem("token"),
};

async function requisicao<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const headers = new Headers(opcoes.headers);
  if (opcoes.body) headers.set("Content-Type", "application/json");

  const token = sessao.token();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const tempo = AbortSignal.timeout(8000);
  const signal = opcoes.signal ? AbortSignal.any([opcoes.signal, tempo]) : tempo;

  let res: Response;
  try {
    res = await fetch(`${API}${caminho}`, { ...opcoes, headers, signal });
  } catch (err) {
    if ((err as Error).name === "AbortError" && opcoes.signal?.aborted) throw err;
    if ((err as Error).name === "TimeoutError") {
      throw new Error("O servidor demorou para responder. Tente de novo.");
    }
    throw new Error("Não foi possível falar com o servidor. Verifique sua conexão.");
  }

  if (res.status === 401 && token && caminho !== "/auth/login") {
    sessao.sair();
    throw new SessaoExpirada();
  }

  const dados = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(dados?.erro ?? "Algo deu errado. Tente de novo.");
  return dados as T;
}

export function login(email: string, senha: string) {
  return requisicao<{ token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
}

export function cadastrar(dados: NovoUsuario) {
  return requisicao<Usuario>("/usuarios", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function listarUsuarios(signal?: AbortSignal) {
  return requisicao<Usuario[]>("/usuarios", { signal });
}
