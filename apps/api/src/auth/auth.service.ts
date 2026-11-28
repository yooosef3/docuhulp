import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { DB } from '../db/db.module';
import type { Database } from '../db/db.module';
import { users } from '../db/schema';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly jwt: JwtService,
  ) {}

  async register(rawEmail: string, password: string) {
    const email = rawEmail.toLowerCase();
    const existing = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing.length > 0) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await hash(password, 10);
    const [user] = await this.db
      .insert(users)
      .values({ email, passwordHash })
      .returning({ id: users.id, email: users.email });

    return this.signToken(user.id, user.email);
  }

  async login(rawEmail: string, password: string) {
    const email = rawEmail.toLowerCase();
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    // Same error for unknown email and wrong password
    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.signToken(user.id, user.email);
  }

  private async signToken(id: string, email: string) {
    const accessToken = await this.jwt.signAsync({ sub: id, email });
    return { accessToken };
  }
}
