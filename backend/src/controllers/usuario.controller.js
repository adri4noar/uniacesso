import bcrypt from "bcrypt";
import repo from "../repositories/usuario.repository.js";
import { validarUsuario, somenteDigitos } from "../utils/validacoes.js";

export async function listar(req, res) {
  const usuarios = await repo.listar();
  return res.status(200).json(usuarios);
}

export async function buscarPorId(req, res) {
  const usuario = await repo.buscarPorId(Number(req.params.id));
  if (!usuario) {
    return res.status(404).json({ erro: "Não encontrado" });
  }
  return res.json(usuario);
}

export async function criar(req, res) {
  const { nome, email, senha, cpf } = req.body ?? {};
  if (!nome || !email || !senha || !cpf) {
    return res.status(400).json({ erro: "Campos obrigatórios" });
  }

  const erro = validarUsuario({ nome, email, senha, cpf });
  if (erro) {
    return res.status(400).json({ erro });
  }

  const emailNormalizado = email.trim().toLowerCase();
  if (await repo.buscarPorEmail(emailNormalizado)) {
    return res.status(409).json({ erro: "E-mail já cadastrado" });
  }

  const cpfLimpo = somenteDigitos(cpf);
  if (await repo.buscarPorCpf(cpfLimpo)) {
    return res.status(409).json({ erro: "CPF já cadastrado" });
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const usuario = await repo.criar({
    nome: nome.trim(),
    email: emailNormalizado,
    senhaHash,
    cpf: cpfLimpo,
  });
  return res.status(201).json(usuario);
}

export async function atualizar(req, res) {
  const id = Number(req.params.id);
  const { nome, email, senha, cpf } = req.body ?? {};

  if (nome === undefined && email === undefined && senha === undefined && cpf === undefined) {
    return res.status(400).json({ erro: "Nenhum campo para atualizar" });
  }

  const erro = validarUsuario({ nome, email, senha, cpf });
  if (erro) {
    return res.status(400).json({ erro });
  }

  if (!(await repo.buscarPorId(id))) {
    return res.status(404).json({ erro: "Não encontrado" });
  }

  const emailNormalizado = email?.trim().toLowerCase();
  if (emailNormalizado) {
    const dono = await repo.buscarPorEmail(emailNormalizado);
    if (dono && dono.id !== id) {
      return res.status(409).json({ erro: "E-mail já cadastrado" });
    }
  }

  const cpfLimpo = cpf ? somenteDigitos(cpf) : undefined;
  if (cpfLimpo) {
    const dono = await repo.buscarPorCpf(cpfLimpo);
    if (dono && dono.id !== id) {
      return res.status(409).json({ erro: "CPF já cadastrado" });
    }
  }

  const usuario = await repo.atualizar(id, {
    nome: nome?.trim(),
    email: emailNormalizado,
    senhaHash: senha ? await bcrypt.hash(senha, 10) : undefined,
    cpf: cpfLimpo,
  });
  return res.json(usuario);
}

export async function remover(req, res) {
  const removido = await repo.remover(Number(req.params.id));
  if (!removido) {
    return res.status(404).json({ erro: "Não encontrado" });
  }
  return res.status(204).end();
}
