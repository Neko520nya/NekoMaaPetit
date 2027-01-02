/** 旧版 XOR + Base64 混淆数据的只读解码工具（仅用于兼容迁移旧配置，不再提供新写入）。 */

function xorTransform(data: Uint8Array, key: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ key[i % key.length];
  }
  return out;
}

export function decryptSecret(encrypted: string, keyMaterial: string): string {
  if (!encrypted) return '';
  try {
    const key = new TextEncoder().encode(keyMaterial);
    const binary = atob(encrypted);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = xorTransform(bytes, key);
    return new TextDecoder().decode(decoded);
  } catch {
    return '';
  }
}

/** 旧版 `enc:v1:` 密文用改名前的品牌前缀（MXU-*）与项目名（MaaPetit）加密，密钥必须保持原样。 */
const LEGACY_PREFIX = 'MXU';
const LEGACY_PROJECT_ALIASES: Record<string, string> = {
  NekoMaaPetit: 'MaaPetit',
  Neko520nya: 'MaaPetit',
};

/** 旧密文里的项目名：改名前的项目名。 */
export function legacyProjectName(projectName?: string): string | undefined {
  if (!projectName) return projectName;
  return LEGACY_PROJECT_ALIASES[projectName] ?? projectName;
}

/** 旧版通知密文的密钥。 */
export function buildNotificationSecretKey(projectName?: string): string {
  const project = legacyProjectName(projectName);
  const base = `${LEGACY_PREFIX}-NOTIFICATION`;
  return project ? `${base}-${project}` : base;
}

export function buildInputSecretKey(
  projectName: string | undefined,
  optionKey: string,
  inputName: string,
): string {
  const project = legacyProjectName(projectName);
  const base = project ? `${LEGACY_PREFIX}-INPUT-${project}` : `${LEGACY_PREFIX}-INPUT`;
  return `${base}-${optionKey}-${inputName}`;
}
