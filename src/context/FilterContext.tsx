import { createContext, useContext, useState, type ReactNode } from 'react'

interface FilterContextValue {
  unitId: string
  tahunAjaranId: string
  angkatan: string
  setUnitId: (value: string) => void
  setTahunAjaranId: (value: string) => void
  setAngkatan: (value: string) => void
  resetFilters: () => void
}

const FilterContext = createContext<FilterContextValue | null>(null)

export function FilterProvider({ children }: { children: ReactNode }) {
  const [unitId, setUnitId] = useState<string>('all')
  const [tahunAjaranId, setTahunAjaranId] = useState<string>('all')
  const [angkatan, setAngkatan] = useState<string>('all')

  const resetFilters = () => {
    setUnitId('all')
    setTahunAjaranId('all')
    setAngkatan('all')
  }

  return (
    <FilterContext.Provider
      value={{
        unitId,
        tahunAjaranId,
        angkatan,
        setUnitId,
        setTahunAjaranId,
        setAngkatan,
        resetFilters,
      }}
    >
      {children}
    </FilterContext.Provider>
  )
}

export function useFilters(): FilterContextValue {
  const context = useContext(FilterContext)
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider')
  }
  return context
}
