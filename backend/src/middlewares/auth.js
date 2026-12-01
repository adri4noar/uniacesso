import jwt from "jsonwebtoken";

export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Token não informado" });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    return next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado" });
  }
}

export function somenteProprioUsuario(req, res, next) {
  if (Number(req.params.id) !== Number(req.usuario.sub)) {
    return res.status(403).json({ erro: "Sem permissão" });
  }
  return next();
}
