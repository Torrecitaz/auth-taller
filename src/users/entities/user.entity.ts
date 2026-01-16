export class User {
  /** Identificador único numérico */
  id: number;

  /** Nombre completo del usuario */
  nombre: string;

  /** Correo electrónico (se usará para el login) */
  email: string;

  /** Contraseña (se guardará siempre hasheada) */
  password: string;

  /** Fecha en la que se creó la cuenta */
  createdAt: Date;
}