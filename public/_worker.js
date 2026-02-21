export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const eventId = url.searchParams.get('eventId');

    // Mengambil file HTML asli dari website Anda
    const response = await env.ASSETS.fetch(request);

    // Jika link yang dibagikan memiliki ID Kegiatan (?eventId=...)
    if (eventId) {
      try {
        // Menggunakan Project ID Firebase Anda yang asli
        const projectId = "event-pmr-smanel"; 
        const appId = "pmr-smanel-app";
        
        // Link untuk mengambil data langsung dari Firebase tanpa perlu login
        const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/artifacts/${appId}/public/data/events_general/${eventId}`;

        const dbRes = await fetch(firestoreUrl);
        const dbData = await dbRes.json();

        // Jika data kegiatan ditemukan di database
        if (dbData.fields) {
          const title = dbData.fields.title?.stringValue || "PMR SMANEL EVENT";
          const description = dbData.fields.description?.stringValue || "Portal Kegiatan PMR SMANEL";
          const imageUrl = dbData.fields.image_url?.stringValue || "https://event.pmrsmanel.my.id/banner.jpg";

          // Secara ajaib mengubah Meta Tag (Thumbnail) sebelum dikirim ke WhatsApp
          return new HTMLRewriter()
            .on('meta[property="og:title"]', { element(e) { e.setAttribute('content', title); } })
            .on('meta[property="og:description"]', { element(e) { e.setAttribute('content', description); } })
            .on('meta[property="og:image"]', { element(e) { e.setAttribute('content', imageUrl); } })
            .on('meta[property="og:image:secure_url"]', { element(e) { e.setAttribute('content', imageUrl); } })
            .on('title', { element(e) { e.setInnerContent(title); } })
            .transform(response);
        }
      } catch (e) {
        console.error("Gagal mengambil data Firebase", e);
      }
    }

    // Jika yang dibagikan adalah link beranda biasa, biarkan normal
    return response;
  }
}