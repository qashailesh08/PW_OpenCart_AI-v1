import dotenv from 'dotenv';
import path from 'path';

// Loads .env (or the file named in ENV_FILE, e.g. ENV_FILE=.env.staging)
dotenv.config({ path: path.resolve(process.cwd(), process.env.ENV_FILE ?? '.env') });

function required(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(
      `Missing required env variable "${key}". Copy .env.example to .env and fill it in.`
    );
  }
  return value;
}

function optional(key: string, fallback = ''): string {
  return process.env[key]?.trim() || fallback;
}

/**
 * Getters are lazy: a variable is only checked when a test actually uses it,
 * so SauceDemo tests don't fail just because OpenCart or DB values are empty.
 */
export const env = {
  runtime: {
    get testEnv() { return optional('TEST_ENV', 'QA'); },
    get author() { return optional('TEST_AUTHOR', 'Shailesh Kumar'); },
  },

  saucedemo: {
    get baseUrl() { return required('SAUCEDEMO_BASE_URL'); },
    get username() { return required('SAUCEDEMO_USERNAME'); },
    get password() { return required('SAUCEDEMO_PASSWORD'); },
  },

  opencart: {
    get baseUrl() { return required('WEB_APP_URL'); },
    get email() { return optional('OPENCART_EMAIL') || required('APP_EMAIL'); },
    get password() { return optional('OPENCART_PASSWORD') || required('APP_PASSWORD'); },
  },

  dummyjson: {
    get baseUrl() { return required('DUMMYJSON_BASE_URL'); },
    get username() { return required('DUMMYJSON_USERNAME'); },
    get password() { return required('DUMMYJSON_PASSWORD'); },
  },

  db: {
    get host() { return required('DB_HOST'); },
    get port() { return Number(optional('DB_PORT', '3306')); },
    get user() { return required('DB_USER'); },
    get password() { return optional('DB_PASSWORD'); },
    get name() { return required('DB_NAME'); },
  },

  banner: {
    get bnurl() { return required('BANNERBUZZ_BASE_URL'); },
    get bnemail() { return required('BANNERBUZZ_GUEST_EMAIL'); },
    get bnfirstname() { return optional('BANNERBUZZ_FIRST_NAME'); },
    get bnlastname() { return optional('BANNERBUZZ_LAST_NAME'); },
    get bnphone() { return optional('BANNERBUZZ_PHONE'); },
    get bnaddress() { return optional('BANNERBUZZ_ADDRESS'); },
    get bncity() { return optional('BANNERBUZZ_CITY'); },
    get bnstate() { return optional('BANNERBUZZ_STATE'); },
    get bnpcode() { return optional('BANNERBUZZ_POSTCODE'); },
    get bncountry() { return optional('BANNERBUZZ_COUNTRY'); },
  }
};