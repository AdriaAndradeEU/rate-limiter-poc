import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Definición de estilos variantes para botones usando Tailwind CSS.
 * 
 * Incluye variantes estándar (default, destructive, outline, etc.) y una
 * variante personalizada 'neon' para efectos visuales "Cyberpunk".
 */
const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_10px_var(--primary-glow)]",
                destructive:
                    "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                outline:
                    "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                secondary:
                    "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                ghost: "hover:bg-accent hover:text-accent-foreground",
                link: "text-primary underline-offset-4 hover:underline",
                // Variante Neon: Borde brillante y efecto glow al hacer hover.
                // Ideal para llamadas a la acción principales en interfaces oscuras.
                neon: "bg-transparent border border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300 shadow-[0_0_10px_var(--primary-glow)]",
            },
            size: {
                default: "h-10 px-4 py-2",
                sm: "h-9 rounded-md px-3",
                lg: "h-11 rounded-md px-8",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

/**
 * Props del componente Button.
 * 
 * @property {boolean} asChild - Si es true, renderiza el componente hijo en lugar de un botón,
 *                               pero pasando las clases y props (Patrón Slot de Radix UI).
 *                               Útil para convertir un <Link> en un botón visualmente.
 */
export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean
}

/**
 * Componente de Botón polimórfico.
 * 
 * Soporta renderizado como 'button' nativo o como cualquier otro elemento
 * si se usa la prop `asChild`.
 * 
 * @example
 * // Botón normal
 * <Button variant="neon" onClick={...}>Click Me</Button>
 * 
 * // Link que parece un botón
 * <Button asChild>
 *   <Link href="/login">Login</Link>
 * </Button>
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"
        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button, buttonVariants }
