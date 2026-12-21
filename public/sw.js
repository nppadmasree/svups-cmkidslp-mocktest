// No offline storage of credentials, questions, or student records.
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET")
    return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>SVUPS Kids</title><h2>SVUPS Kids</h2><p>Reconnect to the internet to open your exam. The timer continues during disconnections.</p><p lang="ml">ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിക്കുക. പരീക്ഷാ സമയം തുടരും.</p><a href="/">Retry / വീണ്ടും ശ്രമിക്കുക</a>',
          {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          },
        ),
    ),
  );
});
