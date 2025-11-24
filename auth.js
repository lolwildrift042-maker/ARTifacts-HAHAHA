// js/auth.js
// minimal client-side auth using db (localStorage)

const AUTH_KEY = 'artifacts_auth_v1';

const auth = {
  _state: JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'),

  currentUser(){
    return this._state && this._state.user ? this._state.user : null;
  },

  async signup({username, email, password}){
    if (!username || !email || !password) throw new Error('All fields required');
    // create via db
    const user = db.createUser({ username, email, password });
    this._state = { user: { id: user.id, username: user.username, email: user.email } };
    localStorage.setItem(AUTH_KEY, JSON.stringify(this._state));
    return this._state.user;
  },

  async login(email, password){
    const user = db.findUserByEmail(email);
    if (!user) throw new Error('No account with that email');
    if (user.passwordHash !== btoa(password)) throw new Error('Incorrect password');
    this._state = { user: { id: user.id, username: user.username, email: user.email } };
    localStorage.setItem(AUTH_KEY, JSON.stringify(this._state));
    return this._state.user;
  },

  logout(){
    localStorage.removeItem(AUTH_KEY);
    this._state = null;
  }
};

window.auth = auth;
