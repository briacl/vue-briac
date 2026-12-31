/**
 * Copie de RÉFÉRENCE du Worker Cloudflare qui envoie les mails du formulaire de contact.
 *
 * - Ce fichier n'est PAS déployé par le projet : il se colle à la main dans Cloudflare
 *   (Workers & Pages > le Worker > « Edit code » > Deploy).
 * - Les secrets ne sont jamais dans le dépôt : `MAILERSEND_API_KEY` (secret) et `ADMIN_EMAIL`
 *   (variable) sont définis dans les réglages du Worker sur Cloudflare.
 *
 * Trois formats de message `type: "contact"` sont gérés :
 *   1. `v: 2`           : page /contact de briac.pp.ua, textes bruts ; tout est traité ici
 *                          (échappement HTML, objet, expéditeur, origine) ;
 *   2. `site` sans `v`  : ancien format de cette page, contenu déjà préparé côté page ;
 *   3. ni l'un ni l'autre : site briac-le-meillat, le texte est échappé ici.
 */
export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const escapeHtml = (s) =>
      String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const toHtml = (s) => escapeHtml(s).replace(/\r?\n/g, "<br>");
    const oneLine = (s, max) => String(s ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

    try {
      const data = await request.json();
      let subject = "Nouveau message";
      let htmlContent = "";
      let fromName = "Portfolio";
      let replyEmail = data.email || env.ADMIN_EMAIL;
      let replyName = data.name || "System";

      if (data.type === "contact" && data.v === 2) {
        // Nouveau format (page /contact de briac.pp.ua) : textes bruts, tout est traité ici
        const name = oneLine(data.name, 100);
        const email = oneLine(data.email, 200);
        const message = String(data.message ?? "").trim().slice(0, 3000);
        if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return json({ success: false, error: "Champs invalides" }, 400);
        }
        const objet = oneLine(data.subject, 150);
        const site = oneLine(data.site, 60);
        subject = objet || `Nouveau message de contact : ${name}`;
        fromName = name; // « Marie Dupont » s'affiche comme expéditeur dans Gmail
        replyEmail = email;
        replyName = name;
        htmlContent =
          `<p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p><p>${toHtml(message)}</p>` +
          (site ? `<hr><p style="color:#888;font-size:12px">Reçu via ${escapeHtml(site)}</p>` : "");
      } else if (data.type === "contact" && data.site) {
        // Page /contact avant le passage au nouveau format : contenu déjà préparé par la page
        subject = `Nouveau message de contact : ${data.name}`;
        htmlContent = `<h3>Message de ${data.name} (${data.email})</h3><p>${data.message}</p>`;
      } else if (data.type === "contact") {
        // Site briac-le-meillat : on échappe désormais le texte (injection HTML)
        subject = `Nouveau message de contact : ${oneLine(data.name, 100)}`;
        htmlContent = `<h3>Message de ${escapeHtml(data.name)} (${escapeHtml(data.email)})</h3><p>${toHtml(data.message)}</p>`;
      } else if (data.type === "verification") {
        subject = "Votre code de vérification";
        htmlContent = `<p>Votre code est : <strong>${escapeHtml(data.code)}</strong></p>`;
      } else {
        return json({ success: false, error: "Type inconnu" }, 400); // plus de mails vides
      }

      const res = await fetch("https://api.mailersend.com/v1/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${env.MAILERSEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: { email: "contact@briac.pp.ua", name: fromName },
          to: [{ email: env.ADMIN_EMAIL }],
          reply_to: { email: replyEmail, name: replyName },
          subject,
          html: htmlContent,
        }),
      });

      return json({ success: res.ok }, res.ok ? 200 : 400);
    } catch (err) {
      return json({ success: false, error: "Erreur interne" }, 500);
    }
  },
};
