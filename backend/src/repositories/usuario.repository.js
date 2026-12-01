import pool from "../database/connection.js";
import Usuario from "../models/usuario.model.js";

const COLUNAS = "id, nome, email, senha_hash, cpf, criado_em";

async function buscarUm(where, valor) {
  const [rows] = await pool.execute(
    `SELECT ${COLUNAS} FROM usuarios WHERE ${where} = ?`,
    [valor]
  );
  return rows[0] ? Usuario.fromRow(rows[0]) : null;
}

export default {
  async listar() {
    const [rows] = await pool.execute(`SELECT ${COLUNAS} FROM usuarios ORDER BY id`);
    return rows.map((row) => Usuario.fromRow(row));
  },

  async buscarPorId(id) {
    return buscarUm("id", id);
  },

  async buscarPorEmail(email) {
    return buscarUm("email", email);
  },

  async buscarPorCpf(cpf) {
    return buscarUm("cpf", cpf);
  },

  async criar({ nome, email, senhaHash, cpf }) {
    const [resultado] = await pool.execute(
      "INSERT INTO usuarios (nome, email, senha_hash, cpf) VALUES (?, ?, ?, ?)",
      [nome, email, senhaHash, cpf]
    );
    return this.buscarPorId(resultado.insertId);
  },

  async atualizar(id, { nome, email, senhaHash, cpf }) {
    const campos = { nome, email, senha_hash: senhaHash, cpf };
    const alterados = Object.entries(campos).filter(([, valor]) => valor !== undefined);

    if (alterados.length > 0) {
      const sets = alterados.map(([coluna]) => `${coluna} = ?`).join(", ");
      const valores = alterados.map(([, valor]) => valor);
      await pool.execute(`UPDATE usuarios SET ${sets} WHERE id = ?`, [...valores, id]);
    }

    return this.buscarPorId(id);
  },

  async remover(id) {
    const [resultado] = await pool.execute("DELETE FROM usuarios WHERE id = ?", [id]);
    return resultado.affectedRows > 0;
  },
};
