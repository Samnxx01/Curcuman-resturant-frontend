import { lazy } from 'react'

/** Cada pantalla se descarga al visitarla; mientras tanto se muestra el preloader. */
export const EstacionesPage = lazy(() => import('../components/estaciones/EstacionesPage').then(m => ({ default: m.EstacionesPage })))
export const Gestion = lazy(() => import('../components/gestion/Gestion').then(m => ({ default: m.Gestion })))
export const KdsPage = lazy(() => import('../components/kds/KdsPage').then(m => ({ default: m.KdsPage })))
export const LoginPage = lazy(() => import('../components/LoginPage').then(m => ({ default: m.LoginPage })))
export const RegisterPage = lazy(() => import('../components/RegisterPage').then(m => ({ default: m.RegisterPage })))
export const RolesPage = lazy(() => import('../components/roles/RolesPage').then(m => ({ default: m.RolesPage })))
export const RutasPage = lazy(() => import('../components/rutas/RutasPage').then(m => ({ default: m.RutasPage })))
export const Vitrina = lazy(() => import('../components/Vitrina').then(m => ({ default: m.Vitrina })))
export const InventarioPanel = lazy(() => import('../components/estaciones/InventarioPanel').then(m => ({ default: m.InventarioPanel })))
