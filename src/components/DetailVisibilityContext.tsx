import { createContext, useContext } from 'react'
import { FULL_DETAIL } from '../lib/detailAccess'

export const DetailVisibilityContext = createContext(FULL_DETAIL)
export const useDetailVisibility = () => useContext(DetailVisibilityContext)
