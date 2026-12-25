// In-memory stand-in for the parts of the Authix SDK this server uses (tests and local UI checks).
// Every verification and reset code is 123456.
export function fakeAuthix() {
  const users = new Map();
  const items = [];
  let next = 1;
  const otps = new Map();
  const fail = (status, message, code) => Promise.reject({ status, message, code });
  const codes = new Map();
  return {
    signInMethods: { password: true, google: true, github: true },
    async getSignInMethods() { return { success: true, methods: this.signInMethods }; },
    oauthSignInUrl({ provider, redirectUrl }) { return `https://authix.test/api/signin/${provider}/start?appId=app&redirect_url=${encodeURIComponent(redirectUrl)}`; },
    // Test helper: what Authix does after Google/GitHub sign-in succeeds for userId.
    issueSignInCode(userId) { const code = `c${next++}`.padEnd(43, "x"); codes.set(code, userId); return code; },
    async exchangeSignInCode({ code }) {
      const userId = codes.get(code);
      codes.delete(code);
      if (!userId) return fail(400, "Sign-in code is invalid or expired.", "INVALID_SIGNIN_CODE");
      users.get(userId).isVerified = true; // Authix verifies the account on Google/GitHub sign-in.
      return { success: true, method: "google", user: users.get(userId) };
    },
    async signupUser({ name, email, password, avatarUrl = null }) {
      if ([...users.values()].some((u) => u.email === email)) return fail(409, "Email is already registered for this app.", "EMAIL_ALREADY_EXISTS");
      const user = { id: `u${next++}`, name, email, password, avatarUrl, isVerified: false, isActive: true, packageInfo: null };
      users.set(user.id, user);
      return { success: true, user };
    },
    async loginUser({ email, password }) {
      const user = [...users.values()].find((u) => u.email === email && u.password === password);
      if (!user) throw new Error("Invalid credentials");
      return { success: true, user };
    },
    async requestEmailVerificationOTP({ email }) { otps.set(email, "123456"); return { success: true }; },
    async verifyEmail({ email, otp }) {
      if (otps.get(email) !== otp) return fail(400, "Invalid or expired code.");
      [...users.values()].find((u) => u.email === email).isVerified = true;
      return { success: true };
    },
    async searchInAllAppUsers({ keys = {} } = {}) {
      const data = [...users.values()].filter((u) => Object.entries(keys).every(([key, value]) => u[key] === value));
      return { success: true, data };
    },
    async getUserProfile({ userId }) { return { success: true, user: users.get(userId) }; },
    async updateUser({ userId, appId, ...fields }) {
      if (!appId) throw new Error("updateUser: 'appId' is required");
      for (const key of ["packageInfo", "password", "extraInfo"]) if (key in fields) users.get(userId)[key] = fields[key];
      return { success: true }; },
    async addUserData({ userId, dataCategory, data }) {
      if (!users.get(userId).isVerified) return fail(403, "Verify the user's email first.");
      const item = { id: `d${next++}`, userId, dataCategory, version: 1, createdAt: new Date(Date.now() + next).toISOString(), ...data };
      items.push(item);
      return { success: true, data: item };
    },
    async getUserData({ userId, category, limit = 20 }) {
      const data = items.filter((i) => i.userId === userId && i.dataCategory === category).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit).map(({ userId: _u, ...rest }) => rest);
      return { success: true, data };
    },
    async updateUserData({ dataId, data, version }) {
      const item = items.find((i) => i.id === dataId);
      if (version !== undefined && item.version !== version) return fail(409, "Version conflict", "VERSION_CONFLICT");
      Object.assign(item, data, { version: item.version + 1, updatedAt: new Date().toISOString() });
      return { success: true, data: item };
    },
    async getSingleUserData({ userId, dataId }) {
      const item = items.find((i) => i.id === dataId && i.userId === userId);
      if (!item) return fail(404, "Record not found.");
      const { userId: _u, ...data } = item;
      return { success: true, data };
    },
    async deleteUserData({ dataId }) { items.splice(items.findIndex((i) => i.id === dataId), 1); return { success: true }; },
    async searchInAllAppUsersData({ category, keys }) {
      const data = items.filter((i) => i.dataCategory === category && Object.entries(keys).every(([k, v]) => i[k] === v));
      return { success: true, data };
    },
  };
}
