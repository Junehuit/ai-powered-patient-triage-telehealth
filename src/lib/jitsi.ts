export function jitsiRoomUrl(slug: string): string {
  const base = process.env.JITSI_BASE_URL ?? "https://meet.jit.si";
  return `${base.replace(/\/$/, "")}/${slug}`;
}
