/** Simula a latência de rede nas actions da Fase 1 (para exibir estados de carregamento). */
export function simulateLatency(ms = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
