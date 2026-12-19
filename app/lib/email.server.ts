import { env } from "cloudflare:workers";
import { SITE } from "~/config";

const FROM = { name: SITE.name, email: "bildirim@birtalep.com" };

function layout(title: string, body: string, button?: { label: string; url: string }) {
  const b = button && { label: esc(button.label), url: esc(button.url) };
  const btn = b
    ? `<p style="margin:28px 0"><a href="${b.url}" style="background:#4338ca;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">${b.label}</a></p>
       <p style="color:#6b6b85;font-size:13px">Düğme çalışmazsa bu bağlantıyı tarayıcına yapıştır:<br><span style="word-break:break-all">${b.url}</span></p>`
    : "";
  return `<!doctype html><html lang="tr"><body style="margin:0;background:#f8f8fc;font-family:Arial,Helvetica,sans-serif;color:#14132b">
  <div style="max-width:520px;margin:0 auto;padding:32px 20px">
    <p style="font-size:22px;font-weight:800;margin:0 0 24px"><span style="color:#4338ca;font-weight:600">bir</span>talep</p>
    <div style="background:#fff;border-radius:20px;padding:28px">
      <h1 style="font-size:20px;margin:0 0 12px">${title}</h1>
      ${body}${btn}
    </div>
    <p style="color:#9a9ab0;font-size:12px;margin-top:20px">Bu e-postayı ${SITE.domain} hesabınla ilgili bir işlem yapıldığı için aldın. Sen yapmadıysan bu e-postayı görmezden gelebilirsin.</p>
  </div></body></html>`;
}

async function send(to: string, subject: string, html: string, text: string) {
  try {
    await env.EMAIL.send({ from: FROM, to, subject, html, text });
    return true;
  } catch (err) {
    // E-posta servisi henüz kurulmadıysa siteyi durdurmayalım; kayıtlara düşelim.
    console.error("E-posta gönderilemedi", { to, subject, err: String(err) });
    return false;
  }
}

export function siteUrl(request: Request) {
  return new URL(request.url).origin;
}

export async function sendVerifyEmail(request: Request, to: string, name: string, token: string) {
  const url = `${siteUrl(request)}/dogrula?t=${token}`;
  if (import.meta.env.DEV) console.log("[geliştirme] Doğrulama bağlantısı:", url);
  return send(
    to,
    `E-posta adresini doğrula | ${SITE.name}`,
    layout(`Hoş geldin ${name}!`, `<p style="line-height:1.6">Hesabını kullanmaya başlamak için e-posta adresini doğrula. Bağlantı 48 saat geçerli.</p>`, { label: "E-postamı doğrula", url }),
    `Hoş geldin ${name}! E-posta adresini doğrulamak için: ${url}`,
  );
}

export async function sendResetEmail(request: Request, to: string, name: string, token: string) {
  const url = `${siteUrl(request)}/sifre-yenile?t=${token}`;
  if (import.meta.env.DEV) console.log("[geliştirme] Şifre yenileme bağlantısı:", url);
  return send(
    to,
    `Şifreni yenile | ${SITE.name}`,
    layout(`Merhaba ${name}`, `<p style="line-height:1.6">Şifreni yenilemek için aşağıdaki düğmeye bas. Bağlantı 1 saat geçerli ve yalnızca bir kez kullanılabilir.</p>`, { label: "Yeni şifre belirle", url }),
    `Şifreni yenilemek için: ${url}`,
  );
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Bildirim e-postası: başlık, birkaç satır metin ve bir düğme. */
export async function sendNoticeEmail(to: string, subject: string, title: string, lines: string[], button: { label: string; url: string }) {
  if (import.meta.env.DEV) console.log("[geliştirme] E-posta:", to, "|", subject, "|", button.url);
  return send(
    to,
    `${subject} | ${SITE.name}`,
    layout(esc(title), lines.map((l) => `<p style="line-height:1.6;margin:0 0 10px">${esc(l)}</p>`).join(""), button),
    `${title}\n\n${lines.join("\n")}\n\n${button.label}: ${button.url}`,
  );
}
