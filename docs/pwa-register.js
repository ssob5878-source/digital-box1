if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('Digital Box service worker registration failed:', error);
  });
}
