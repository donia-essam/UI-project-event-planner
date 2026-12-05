export default function Button({ variant = "primary", children, ...rest }) {
  const styles =
    variant === "primary"
      ? "bg-brand text-white dark:text-canvas"
      : "border-2 border-brand text-brand";
  return (
    <button className={`px-4 py-2 rounded-lg font-bold ${styles}`} {...rest}>
      {children}
    </button>
  );
}
