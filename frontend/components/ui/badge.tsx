import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Definición de estilos variantes usando CVA.
 * 
 * Permite definir clases base (comunes a todos los badges) y variantes
 * específicas (default, secondary, success, error) que cambian colores de fondo y texto.
 */
const badgeVariants = cva(
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
                secondary:
                    "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
                destructive:
                    "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
                outline: "text-foreground",
                // Variantes personalizadas para el Rate Limiter PoC
                success: "border-transparent bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30",
                error: "border-transparent bg-red-500/20 text-red-400 hover:bg-red-500/30",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

/**
 * Props del componente Badge.
 * Hereda todos los atributos de un div HTML estándar y añade las variantes de estilo.
 */
export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

/**
 * Componente Badge (Etiqueta).
 * 
 * Se utiliza para mostrar estados cortos y concisos, como el código de estado HTTP (200, 429).
 * 
 * @example
 * <Badge variant="success">200 OK</Badge>
 * <Badge variant="error">429 BLOCKED</Badge>
 */
function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    )
}

export { Badge, badgeVariants }
