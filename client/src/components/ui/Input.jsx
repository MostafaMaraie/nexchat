/**
 * Reusable Input component.
 * Wraps a label, the native input, and an optional error message
 * into one composable unit. Accepts all standard <input> props via spread.
 */
const Input = ({ label, error, className = "", ...props }) => (
    <div className="flex flex-col gap-1.5">
        {label && (
            <label className="text-sm font-medium text-gray-300">{label}</label>
        )}
        <input
            className={`
        w-full px-4 py-2.5 rounded-lg text-sm
        bg-gray-800 border text-gray-100
        placeholder:text-gray-500
        outline-none transition-colors duration-150
        focus:ring-2 focus:ring-blue-500 focus:border-transparent
        ${error ? "border-red-500" : "border-gray-700 hover:border-gray-500"}
        ${className}
      `}
            {...props}
        />
        {error && (
            <p className="text-xs text-red-400 mt-0.5">{error}</p>
        )}
    </div>
);

export default Input;
