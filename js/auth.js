// js/auth.js

function initAuth(onUserChanged) {
  if (!window.netlifyIdentity) {
    console.warn("Netlify Identity Widget não foi carregado.");
    return;
  }

  netlifyIdentity.on('init', user => {
    if (onUserChanged) onUserChanged(user);
  });

  netlifyIdentity.on('login', user => {
    netlifyIdentity.close();
    if (onUserChanged) onUserChanged(user);
  });

  netlifyIdentity.on('logout', () => {
    if (onUserChanged) onUserChanged(null);
  });
}

function openLoginModal() {
  if (window.netlifyIdentity) {
    netlifyIdentity.open();
  }
}

function logoutUser() {
  if (window.netlifyIdentity) {
    netlifyIdentity.logout();
  }
}