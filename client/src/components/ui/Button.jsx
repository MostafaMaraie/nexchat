/**
 * Reusable Button component.
 * Supports a loading state that shows a spinner and disables interaction.
 * Accepts all standard <button> props via spread.
 */
const Button = ({
    children,
    isLoading = false,
    variant = "primary",
    className = "",
    ...props
}) => {
    const base =
        "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-950";

    const variants = {
        primary: "bg-blue-600 hover:bg-blue-500 text-white focus:ring-blue-500",
        ghost: "bg-transparent hover:bg-gray-800 text-gray-300 border border-gray-700",
    };

    return (
        <button
            disabled={isLoading || props.disabled}
            className={`${base} ${variants[variant]} ${className}`}
            {...props}
        >
            {isLoading && (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {children}
        </button>
    );
};

export default Button;
