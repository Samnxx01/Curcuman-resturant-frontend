import { createContext, useContext } from 'react'
import { services } from '../services'
import type { Services } from '../domain/ports'

export const ServicesContext = createContext<Services>(services)
export const useServices = () => useContext(ServicesContext)
