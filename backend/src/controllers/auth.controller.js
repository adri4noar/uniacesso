import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import repo from "../repositories/usuario.repository.js";

export async function login(req, res) {
  const { email, senha } = req.body ?? {};
  if (typeof email !== "string" || typeof senha !== "string" || !email || !senha) {
    return res.status(400).json({ erro: "Informe e-mail e senha" });
  }

  const usuario = await repo.buscarPorEmail(email.trim().toLowerCase());
  const senhaConfere = usuario && (await bcrypt.compare(senha, usuario.senhaHash));
  if (!senhaConfere) {
    return res.status(401).json({ erro: "Credenciais inválidas" });
  }

  const token = jwt.sign(
    { sub: usuario.id, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  return res.json({ token });
}
