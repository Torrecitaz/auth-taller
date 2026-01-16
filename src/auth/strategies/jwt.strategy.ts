import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

// Esta clave debe ser la misma que uses en el AuthModule
export const JWT_SECRET = 'mi_clave_secreta_muy_segura_2024';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // Extrae el token del header "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  // Si el token es válido, NestJS llama a este método automáticamente
  async validate(payload: any) {
    // Lo que retornes aquí se guardará en req.user
    return {
      userId: payload.sub,
      email: payload.email,
      nombre: payload.nombre,
    };
  }
}