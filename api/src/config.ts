import { z } from 'zod';

const ConfigSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']),
  port: z.number().int().positive().max(65535).default(3000),
  databaseUrl: z.string().min(1),
  redisUrl: z.string().min(1),
  jwtSecret: z.string().min(32),
  jwtAccessTokenExpiresIn: z.string().default('15m'),
  jwtRefreshTokenExpiresIn: z.string().default('30d'),
  bcryptCost: z.number().int().min(10).max(31).default(12),
  smtpHost: z.string().default('localhost'),
  smtpPort: z.number().int().positive().default(587),
  smtpUser: z.string().optional(),
  smtpPass: z.string().optional(),
  smtpFrom: z.string().email(),
  agentWsUrl: z.string().url(),
  agentWsTimeout: z.number().int().positive().default(30000),
  sybilIpHmacSecret: z.string().min(32),
  sybilIpKeyRotationDays: z.number().int().positive().default(30),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  const parsed = ConfigSchema.safeParse({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    jwtSecret: process.env.JWT_SECRET,
    jwtAccessTokenExpiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN,
    jwtRefreshTokenExpiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN,
    bcryptCost: parseInt(process.env.BCRYPT_COST || '12', 10),
    smtpHost: process.env.SMTP_HOST,
    smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
    smtpFrom: process.env.SMTP_FROM || 'noreply@rwaxvpn.local',
    agentWsUrl: process.env.AGENT_WS_URL,
    agentWsTimeout: parseInt(process.env.AGENT_WS_TIMEOUT || '30000', 10),
    sybilIpHmacSecret: process.env.SYBIL_IP_HMAC_SECRET,
    sybilIpKeyRotationDays: parseInt(process.env.SYBIL_IP_KEY_ROTATION_DAYS || '30', 10),
  });

  if (!parsed.success) {
    const missingFields = parsed.error.flatten().fieldErrors;
    console.error('❌ Configuration validation failed:');
    console.error('Missing or invalid environment variables:');
    Object.entries(missingFields).forEach(([field, errors]) => {
      console.error(`  - ${field}: ${errors?.join(', ')}`);
    });
    console.error('\nPlease check your .env file. See .env.example for required variables.');
    process.exit(1);
  }

  return parsed.data;
}
