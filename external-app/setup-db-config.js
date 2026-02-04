// Helper script to copy database config from main project
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import dotenv from 'dotenv';

// Load .env to get current config
dotenv.config({ path: resolve(process.cwd(), '../.env') });
dotenv.config({ path: resolve(process.cwd(), '.env') });

const mainEnvPath = resolve(process.cwd(), '../.env');
const localEnvPath = resolve(process.cwd(), '.env');

console.log('=== Setting up Database Configuration ===\n');

if (existsSync(mainEnvPath)) {
  console.log('✅ Found main project .env file');
  const mainEnv = readFileSync(mainEnvPath, 'utf8');
  
  // Extract database config
  const dbConfig = {
    DB_HOST: extractValue(mainEnv, 'DB_HOST'),
    DB_PORT: extractValue(mainEnv, 'DB_PORT'),
    DB_NAME: extractValue(mainEnv, 'DB_NAME'),
    DB_USER: extractValue(mainEnv, 'DB_USER'),
    DB_PASSWORD: extractValue(mainEnv, 'DB_PASSWORD'),
  };

  // Create or update local .env
  let localEnv = '';
  if (existsSync(localEnvPath)) {
    localEnv = readFileSync(localEnvPath, 'utf8');
  }

  // Update or add database config
  let updated = false;
  for (const [key, value] of Object.entries(dbConfig)) {
    if (value) {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(localEnv)) {
        localEnv = localEnv.replace(regex, `${key}=${value}`);
      } else {
        localEnv += `\n${key}=${value}`;
      }
      updated = true;
    }
  }

  if (updated) {
    writeFileSync(localEnvPath, localEnv);
    console.log('✅ Database configuration copied to external-app/.env');
    console.log('\nDatabase config:');
    console.log(`  DB_HOST=${dbConfig.DB_HOST || 'localhost'}`);
    console.log(`  DB_PORT=${dbConfig.DB_PORT || '5432'}`);
    console.log(`  DB_NAME=${dbConfig.DB_NAME || 'walletz'}`);
    console.log(`  DB_USER=${dbConfig.DB_USER || 'postgres'}`);
    console.log(`  DB_PASSWORD=${dbConfig.DB_PASSWORD ? '***' : 'NOT SET'}`);
  } else {
    console.log('⚠️  No database config found in main .env');
  }
} else {
  console.log('❌ Main project .env not found');
  console.log('   Creating template .env file...');
  
  const template = `# Database Configuration (copy from main project .env)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=walletz
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here

# WalletZ API
WALLETZ_API_URL=http://localhost:3000
AUTH_METHOD=oauth2
OAUTH2_ACCESS_TOKEN=dev-token-placeholder
MERCHANT_BANK_ACCOUNT=MERCHANT_ACC_12345
`;
  
  writeFileSync(localEnvPath, template);
  console.log('✅ Created .env template');
  console.log('   Please edit .env and add your database password');
}

function extractValue(envContent, key) {
  const match = envContent.match(new RegExp(`^${key}=(.*)$`, 'm'));
  return match ? match[1].trim() : null;
}

