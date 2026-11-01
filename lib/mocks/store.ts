/**
 * Estado mutável dos mocks da Fase 1, compartilhado via `globalThis`.
 *
 * No Next.js, Server Actions e Server Components são empacotados em camadas
 * diferentes, cada uma com sua própria instância dos módulos. Sem isto, o que
 * uma action grava (ex.: novo workspace) não é visto pela página seguinte.
 * Também preserva os dados entre hot reloads. Removido na Fase 2.
 */
const store = globalThis as typeof globalThis & { __nocodeCrmMocks?: Map<string, unknown> }

export function sharedMock<T>(key: string, create: () => T): T {
  store.__nocodeCrmMocks ??= new Map()
  if (!store.__nocodeCrmMocks.has(key)) store.__nocodeCrmMocks.set(key, create())
  return store.__nocodeCrmMocks.get(key) as T
}
