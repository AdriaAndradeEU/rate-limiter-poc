import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Componente contenedor Card (Tarjeta).
 * 
 * Bloque fundamental de la interfaz de usuario.
 * Incluye la clase personalizada 'glass-panel' para efectos de desenfoque (backdrop-blur)
 * si está definida en tu CSS global.
 */
const Card = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "rounded-lg border bg-card text-card-foreground shadow-sm glass-panel",
            className
        )}
        {...props}
    />
))
Card.displayName = "Card"

/**
 * Cabecera de la tarjeta.
 * Contenedor para el Título y la Descripción.
 */
const CardHeader = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("flex flex-col space-y-1.5 p-6", className)}
        {...props}
    />
))
CardHeader.displayName = "CardHeader"

/**
 * Título principal de la tarjeta.
 * 
 * Renderiza un <h3> con estilos de tipografía ajustados.
 * Usa 'text-gradient' para efectos de color si está disponible en CSS.
 */
const CardTitle = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
    <h3
        ref={ref}
        className={cn(
            "text-2xl font-semibold leading-none tracking-tight text-gradient",
            className
        )}
        {...props}
    />
))
CardTitle.displayName = "CardTitle"

/**
 * Descripción o subtítulo de la tarjeta.
 * Color atenuado (neutral-400) para texto secundario.
 */
const CardDescription = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
    <p
        ref={ref}
        className={cn("text-sm text-neutral-400 dark:text-neutral-400", className)}
        {...props}
    />
))
CardDescription.displayName = "CardDescription"

/**
 * Contenedor de contenido principal.
 * Tiene padding pero elimina el padding superior (pt-0) para alinearse con el Header.
 */
const CardContent = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

/**
 * Pie de página de la tarjeta.
 * Útil para botones de acción o enlaces secundarios.
 */
const CardFooter = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("flex items-center p-6 pt-0", className)}
        {...props}
    />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
