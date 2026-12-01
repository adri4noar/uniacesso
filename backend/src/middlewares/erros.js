export function rotaNaoEncontrada(req, res) {
  return res.status(404).json({ erro: "Rota não encontrada" });
}

export function tratarErros(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido" });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ erro: "Requisição muito grande" });
  }

  if (err.code === "ER_DUP_ENTRY") {
    const campo = err.sqlMessage.includes("cpf") ? "CPF" : "E-mail";
    return res.status(409).json({ erro: `${campo} já cadastrado` });
  }

  console.error(err);
  return res.status(500).json({ erro: "Erro interno no servidor" });
}
