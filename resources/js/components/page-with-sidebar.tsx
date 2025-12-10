import * as React from 'react'
import { useTranslation } from 'react-i18next'

interface Props {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
  fullWidth?: boolean
  className?: string
}

export default function PageWithSidebar({ title, description, actions, children, fullWidth = false, className }: Props) {
  return (
    <div className={"flex flex-1 flex-col gap-4 rounded-xl p-4 " + (fullWidth ? 'w-full h-screen' : 'max-w-4xl') + (className ? ' ' + className : '')}>
      {title && (
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            {description && <p className="text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      <div className="w-full min-h-0">{children}</div>
    </div>
  )
}
