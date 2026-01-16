import { 
  Injectable, 
  ConflictException, 
  UnauthorizedException 
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  /**
   * REGISTRO DE USUARIO
   */
  async register(registerDto: RegisterDto) {
    const { email, password, nombre } = registerDto;

    // 1. Verifica que el email no exista
    const userExists = this.usersService.findByEmail(email);
    if (userExists) {
      throw new ConflictException('El email ya está registrado');
    }

    // 2. Hashea la contraseña (10 rondas de sal)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Crea el usuario en el "almacén"
    const user = this.usersService.create({
      nombre,
      email,
      password: hashedPassword,
    });

    // 4. Retorna el usuario sin la contraseña por seguridad
    const { password: _, ...result } = user;
    return {
      message: 'Usuario registrado exitosamente',
      user: result,
    };
  }

  /**
   * LOGIN DE USUARIO
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1. Busca usuario por email
    const user = this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2. Verifica si la contraseña coincide con el hash guardado
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3. Generar el Payload (datos que viajarán dentro del token)
    const payload = { 
      sub: user.id, 
      email: user.email, 
      nombre: user.nombre 
    };

    // 4. Retorna el token JWT y datos básicos
    return {
      message: 'Login exitoso',
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
      },
    };
  }

  /**
   * OBTENER PERFIL
   */
  getProfile(userId: number) {
    const user = this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    
    const { password, ...result } = user;
    return result;
  }
}