import { useState } from 'react'

export function useTabs<T extends string>(initial: T) {
  const [active, select] = useState<T>(initial)
  return { active, select }
}
