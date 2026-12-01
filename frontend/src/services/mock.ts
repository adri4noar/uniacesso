import type { NovoUsuario } from "./api.ts";

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loginMock(email: string, senha: string) {
  await espera(800);
  if (email === "ana@email.com" && senha === "Segura@123") {
    return { token: "token-falso" };
  }
  throw new Error("Credenciais inválidas");
}

export async function cadastrarMock(dados: NovoUsuario) {
  await espera(800);
  if (dados.email === "teste@teste.com") {
    throw new Error("E-mail já cadastrado");
  }
  return { id: 99, nome: dados.nome, email: dados.email, cpf: dados.cpf };
}
