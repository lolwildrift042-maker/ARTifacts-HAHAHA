// js/database.js
// Simple localStorage-backed mock DB for ARTifacts

const DB_KEY = 'artifacts_db_v1';

const defaults = {
  users: [], // {id, username, email, passwordHash}
  artists: [], // {id, name, code, bio, artworks: [artworkIds], featured}
  artworks: [] // {id, artistId, title, src}
};

function uid(prefix='id'){
  return prefix + '-' + Math.random().toString(36).slice(2,9);
}

function read() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(defaults));
    return JSON.parse(JSON.stringify(defaults));
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    localStorage.setItem(DB_KEY, JSON.stringify(defaults));
    return JSON.parse(JSON.stringify(defaults));
  }
}

function write(state) {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
}

const db = {
  _state: read(),

  save(){
    write(this._state);
  },

  // user helpers
  createUser({username, email, password}){
    const exists = this._state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) throw new Error('Email already registered');
    if (password.length < 8) throw new Error('Password must be at least 8 characters');
    const user = { id: uid('user'), username, email, passwordHash: btoa(password) };
    this._state.users.push(user);
    this.save();
    return user;
  },

  findUserByEmail(email){
    return this._state.users.find(u => u.email.toLowerCase() === (email||'').toLowerCase());
  },

  // artist helpers
  createArtist({name, code, bio}){
    if (!name || !code) throw new Error('Name and code required');
    const existing = this._state.artists.find(a => a.code.toLowerCase() === code.toLowerCase());
    if (existing) throw new Error('Artist code already used');
    const artist = { id: uid('artist'), name, code, bio, artworks: [], featured: true };
    this._state.artists.push(artist);
    this.save();
    return artist;
  },

  getAllArtists(){ return this._state.artists.slice().reverse(); },

  getFeatured(){
    return this._state.artists.filter(a => a.featured).slice(0,12);
  },

  findArtistByCode(code){ if(!code) return null; return this._state.artists.find(a => a.code.toLowerCase() === code.toLowerCase()); },

  findArtistById(id){ return this._state.artists.find(a => a.id === id) || null; },

  // artwork helpers
  addArtwork(artistId, {title, src}){
    const artist = this.findArtistById(artistId);
    if (!artist) throw new Error('Artist not found');
    const art = { id: uid('art'), artistId, title, src };
    this._state.artworks.push(art);
    artist.artworks.push(art.id);
    this.save();
    return art;
  },

  getArtworksForArtist(artistId){
    return this._state.artworks.filter(a => a.artistId === artistId);
  },

  findArtworkById(id){
    return this._state.artworks.find(a => a.id === id) || null;
  },

  getAnyArtwork(){
    return this._state.artworks[0] || null;
  },

  findArtistByIdOrCode(q){
    return this.findArtistById(q) || this.findArtistByCode(q);
  }
};

// Export as global for pages
window.db = db;
