// *************** memegen.link URL builder
// Spec: https://api.memegen.link/  (text path-encoded)

const encodeMemeText = (text: string): string => {
  if (!text) return '_';
  return text
    .replace(/_/g, '__')
    .replace(/-/g, '--')
    .replace(/ /g, '_')
    .replace(/\?/g, '~q')
    .replace(/&/g, '~a')
    .replace(/%/g, '~p')
    .replace(/#/g, '~h')
    .replace(/\//g, '~s')
    .replace(/\\/g, '~b')
    .replace(/</g, '~l')
    .replace(/>/g, '~g')
    .replace(/"/g, "''")
    .replace(/\n/g, '~n');
};

export const buildMemeUrl = (template: string, top: string, bottom: string): string => {
  const t = encodeMemeText(top);
  const b = encodeMemeText(bottom);
  return `https://api.memegen.link/images/${template}/${t}/${b}.png?width=500`;
};
