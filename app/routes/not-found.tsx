export function loader() {
  throw new Response("Bulunamadı", { status: 404 });
}
export default function NotFound() {
  return null;
}
