// js/station.js
const station = (function(){
  function renderArtist(id){
    const artist = db.findArtistById(id);
    if (!artist) {
      document.getElementById('stationHeader').innerHTML = '<p class="muted">Artist not found.</p>';
      return;
    }
    const artworks = db.getArtworksForArtist(artist.id);

    document.getElementById('stationHeader').innerHTML = `
      <div style="display:flex;gap:12px;align-items:center;width:100%">
        <div class="station-avatar">${artist.name.split(' ').slice(0,2).map(s=>s[0]).join('').toUpperCase()}</div>
        <div>
          <h2 style="margin:0">${artist.name}</h2>
          <p class="muted small">${artist.bio || ''}</p>
          <div style="margin-top:8px">
            <a class="btn small" href="ar.html?art=${encodeURIComponent(artworks?.[0]?.id || '')}">View AR</a>
            <a class="btn small ghost" href="#">Share</a>
          </div>
        </div>
      </div>
    `;

    const gallery = document.getElementById('gallery');
    if (!artworks.length) {
      gallery.innerHTML = '<p class="muted">No artworks yet.</p>';
      return;
    }
    gallery.innerHTML = artworks.map(a => `
      <article class="card" style="display:flex;flex-direction:column;">
        <div class="card-media" style="background-image:url(${a.src})"></div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <h4 style="margin:8px 0 4px">${a.title}</h4>
            <p class="muted small">ID: ${a.id}</p>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <a class="btn small" href="ar.html?art=${encodeURIComponent(a.id)}">AR</a>
            <button class="btn small ghost" onclick="station.copyCode('${a.id}')">Copy ID</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function copyCode(text){
    navigator.clipboard?.writeText(text).then(()=> alert('Copied: ' + text)).catch(()=> alert('Copy failed: ' + text));
  }

  return { renderArtist, copyCode };
})();
window.station = station;
