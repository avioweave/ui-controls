export function matchesAccept(file: File, accept: string): boolean {
  const tokens = accept.split(',').map((t) => t.trim());
  for (const token of tokens) {
    if (token.startsWith('.')) {
      if (file.name.toLowerCase().endsWith(token.toLowerCase())) return true;
    } else if (token.endsWith('/*')) {
      if (file.type.startsWith(token.slice(0, -1))) return true;
    } else {
      if (file.type === token) return true;
    }
  }
  return false;
}
