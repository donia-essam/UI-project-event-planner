export default function Button({ variant = "primary", children, ...rest }) {
  const styles =
    variant === "primary"
      ? "bg-[#3E4B8E] text-white"
      : "border border-[#3E4B8E] text-[#3E4B8E]";
  return (
    <button className={`px-4 py-2 rounded-lg font-bold ${styles}`} {...rest}>
      {children}
    </button>
  );
}
