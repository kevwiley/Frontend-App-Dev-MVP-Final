
const ACCOUNTS_KEY = "tvlibrary_accounts";
const SESSION_KEY = "tvlibrary_session";

//sessions expire after 1 hour
const SESSION_DURATION = 60 * 60 * 1000;

//password hashing settings
const HASH_ITERATIONS = 120000;

//read all locally registered accounts
function getAccounts() {
  try {
    const savedAccounts = localStorage.getItem(ACCOUNTS_KEY);
    const accounts = savedAccounts ? JSON.parse(savedAccounts) : [];

    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

//save accounts to localStorage
function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

//create a safe user object without password information
function getSafeUser(account) {
  return {
    id: account.id,
    username: account.username,
    role: account.role,
    watchlist: account.watchlist || [],
    followedActors: account.followedActors || [],
  };
}

//validate usernames
function validateUsername(username) {
  if (typeof username !== "string") {
    throw new Error("Please enter a valid username.");
  }

  const cleanedUsername = username.trim();

  if (cleanedUsername.length < 3 || cleanedUsername.length > 20) {
    throw new Error("Username must be between 3 and 20 characters.");
  }

  if (!/^[a-zA-Z0-9_]+$/.test(cleanedUsername)) {
    throw new Error(
      "Username can only contain letters, numbers, and underscores."
    );
  }

  return cleanedUsername.toLowerCase();
}

//validate passwords
function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }
}

//generate a random hexadecimal string
function generateRandomString(byteLength = 32) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

//hash a password using PBKDF2 and SHA-256
async function hashPassword(password, salt) {
  if (!crypto.subtle) {
    throw new Error(
      "Secure password hashing requires HTTPS or localhost."
    );
  }

  const encoder = new TextEncoder();

  const passwordKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new Uint8Array(
        salt.match(/.{2}/g).map((byte) => parseInt(byte, 16))
      ),
      iterations: HASH_ITERATIONS,
      hash: "SHA-256",
    },
    passwordKey,
    256
  );

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

//register a new regular user account
export async function registerUser(username, password) {
  const normalizedUsername = validateUsername(username);
  validatePassword(password);

  const accounts = getAccounts();

  const existingAccount = accounts.find(
    (account) => account.username === normalizedUsername
  );

  if (existingAccount) {
    throw new Error("That username is already taken.");
  }

  const salt = generateRandomString(16);
  const passwordHash = await hashPassword(password, salt);

  const newAccount = {
    id: crypto.randomUUID(),
    username: normalizedUsername,
    passwordHash,
    salt,
    role: "user",
    watchlist: [],
    followedActors: [],
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  return getSafeUser(newAccount);
}

//create an administrator account
export async function createAdminAccount(username, password) {
  const normalizedUsername = validateUsername(username);
  validatePassword(password);

  const accounts = getAccounts();

  const existingAccount = accounts.find(
    (account) => account.username === normalizedUsername
  );

  if (existingAccount) {
    throw new Error("That username is already taken.");
  }

  const salt = generateRandomString(16);
  const passwordHash = await hashPassword(password, salt);

  const newAccount = {
    id: crypto.randomUUID(),
    username: normalizedUsername,
    passwordHash,
    salt,
    role: "admin",
    watchlist: [],
    followedActors: [],
  };

  accounts.push(newAccount);
  saveAccounts(accounts);

  return getSafeUser(newAccount);
}

//log in an existing account
export async function loginUser(username, password) {
  if (!username || !password) {
    throw new Error("Please enter both username and password.");
  }

  const normalizedUsername = username.trim().toLowerCase();
  const accounts = getAccounts();

  const account = accounts.find(
    (item) => item.username === normalizedUsername
  );

  if (!account) {
    throw new Error("Invalid username or password.");
  }

  const enteredPasswordHash = await hashPassword(
    password,
    account.salt
  );

  if (enteredPasswordHash !== account.passwordHash) {
    throw new Error("Invalid username or password.");
  }

  //create a random session token
  const token = generateRandomString(32);

  //set the session expiration time
  const expiresAt = Date.now() + SESSION_DURATION;

  const session = {
    token,
    userId: account.id,
    expiresAt,
  };

  //store the active session in sessionStorage
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

  return {
    user: getSafeUser(account),
    token,
    expiresAt,
  };
}

//retrieve the current session
export function getCurrentSession() {
  try {
    const savedSession = sessionStorage.getItem(SESSION_KEY);

    if (!savedSession) {
      return null;
    }

    const session = JSON.parse(savedSession);

    //check whether the session has expired
    if (!session.token || Date.now() >= session.expiresAt) {
      logoutUser();
      return null;
    }

    const accounts = getAccounts();

    const account = accounts.find(
      (item) => item.id === session.userId
    );

    if (!account) {
      logoutUser();
      return null;
    }

    return {
      user: getSafeUser(account),
      token: session.token,
      expiresAt: session.expiresAt,
    };
  } catch {
    logoutUser();
    return null;
  }
}

//log out the current user
export function logoutUser() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function updateUserWatchlist(userId, watchlist) {
  const accounts = getAccounts();

  const updatedAccounts = accounts.map((account) => {
    if (account.id === userId) {
      return {
        ...account,
        watchlist,
      };
    }

    return account;
  });

  saveAccounts(updatedAccounts);
}

export function updateUserFollowedActors(userId, followedActors) {
  const accounts = getAccounts();

  const updatedAccounts = accounts.map((account) => {
    if (account.id === userId) {
      return {
        ...account,
        followedActors,
      };
    }

    return account;
  });

  saveAccounts(updatedAccounts);
}

export function getAllUsers() {
  const accounts = getAccounts();

  return accounts.map((account) => getSafeUser(account));
}

