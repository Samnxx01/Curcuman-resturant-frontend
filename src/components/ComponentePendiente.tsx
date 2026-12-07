export const ComponentePendiente = ({ nombre }: { nombre: string }) => <div className="auth-card">
  <span className="eyebrow">Componente pendiente</span>
  <h1>{nombre}</h1>
  <p className="ayuda">Esta ruta está parametrizada, pero el componente <code>{nombre}</code> todavía no existe en el frontend.
    Créalo y regístralo en <code>app/screens.tsx</code>.</p>
</div>
