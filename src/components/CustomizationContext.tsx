import { createContext, useContext } from 'react'
import type { Customization } from '../types'

export const CustomizationContext = createContext<Customization | undefined>(undefined)
export const useCustomization = () => useContext(CustomizationContext)
