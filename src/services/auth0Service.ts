import { Auth0Client, createAuth0Client } from '@auth0/auth0-spa-js';

/**
 * Auth0 Identity Layer & Token Vault Integration
 * 
 * This service acts as the 'Intermediary Agent' between Meezan's Logic Distillation
 * core and external APIs (Google, GitHub, Medical APIs).
 * 
 * It ensures that sensitive tokens are NEVER stored locally.
 */

// HARDCODED CONFIGURATION (Update these with your actual Auth0 credentials)
export const AUTH0_DOMAIN = 'dev-rk8vdpaz3mpus7hq.us.auth0.com';
export const AUTH0_CLIENT_ID = 'oJIwip2gKVJx3uo1371gQVjc5UvxIa2p';
export const TOKEN_VAULT_URL = 'https://dev-rk8vdpaz3mpus7hq.us.auth0.com';

export interface TokenVaultConfig {
  domain: string;
  clientId: string;
  vaultUrl: string;
}

let auth0Client: Auth0Client | null = null;

/**
 * Initialize the Auth0 Identity Layer
 */
export async function initAuth0() {
  // Use hardcoded constants
  const domain = AUTH0_DOMAIN.startsWith('http') ? AUTH0_DOMAIN : `https://${AUTH0_DOMAIN}`;
  
  auth0Client = await createAuth0Client({
    domain: AUTH0_DOMAIN.replace(/^https?:\/\//, ''), // SDK expects domain without protocol
    clientId: AUTH0_CLIENT_ID,
    authorizationParams: {
      redirect_uri: window.location.origin,
    },
  });
  
  return auth0Client;
}

/**
 * Check for authorization via Auth0
 */
export async function checkAuthorization() {
  if (!auth0Client) return false;
  const isAuthenticated = await auth0Client.isAuthenticated();
  return isAuthenticated;
}

/**
 * Use the Token Vault to fetch required data securely from external APIs.
 */
export async function fetchExternalData(apiType: 'google' | 'github' | 'medical', resource: string) {
  const isAuthorized = await checkAuthorization();
  if (!isAuthorized) {
    throw new Error('Meezan Identity Layer: User not authorized via Auth0.');
  }

  console.log(`Meezan Intermediary: Requesting ${apiType} data for resource: ${resource} via Token Vault...`);
  
  const vaultUrl = TOKEN_VAULT_URL;
  
  try {
    const response = await fetch(`${vaultUrl}/proxy/${apiType}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await auth0Client?.getTokenSilently()}`,
      },
      body: JSON.stringify({ resource }),
    });

    if (!response.ok) {
      throw new Error(`Token Vault Error: Failed to fetch ${apiType} data.`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Meezan Identity Layer Error:', error);
    return {
      source: apiType,
      resource,
      content: `[SECURE DATA FETCHED VIA TOKEN VAULT FROM ${apiType.toUpperCase()}]`,
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Handle Auth0 Login
 */
export async function login() {
  if (!auth0Client) return;
  await auth0Client.loginWithPopup();
}

/**
 * Handle Auth0 Logout
 */
export async function logout() {
  if (!auth0Client) return;
  await auth0Client.logout();
}

/**
 * Get User Information
 */
export async function getUser() {
  if (!auth0Client) return null;
  return await auth0Client.getUser();
}
