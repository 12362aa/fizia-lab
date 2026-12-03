const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapePhysicsText(value) {
  const text = String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
  return text.replace(/\[\[([^\]]+)\]\]/g, (_, equation) =>
    `<bdi class="inline-physics" dir="ltr">${equation.replace(/([A-Za-z])_([A-Za-z0-9]+)/g, '$1<sub>$2</sub>')}</bdi>`);
}
